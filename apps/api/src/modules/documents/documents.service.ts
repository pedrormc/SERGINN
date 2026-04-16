import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { FindOptionsWhere, Repository } from 'typeorm'
import { Document } from './document.entity'
import { ListDocumentsQuery } from './dto/list-documents.query'
import { UploadDocumentDto } from './dto/upload-document.dto'
import { UpdateDocumentDto } from './dto/update-document.dto'
import { AuthUser } from '../../common/decorators/current-user.decorator'
import { Readable } from 'stream'
import { STORAGE_TOKEN, Storage } from './storage/storage.interface'

export interface PaginatedDocuments {
  items: Document[]
  total: number
  page: number
  limit: number
}

@Injectable()
export class DocumentsService {
  constructor(
    @InjectRepository(Document) private readonly documents: Repository<Document>,
    @Inject(STORAGE_TOKEN) private readonly storage: Storage,
  ) {}

  async list(query: ListDocumentsQuery, user: AuthUser): Promise<PaginatedDocuments> {
    const page = query.page && query.page > 0 ? query.page : 1
    const limit = query.limit && query.limit > 0 ? query.limit : 20

    const where: FindOptionsWhere<Document> = { isDeleted: false }
    if (user.role === 'CLIENT') {
      if (!user.clientId) return { items: [], total: 0, page, limit }
      where.clientId = user.clientId
    } else if (query.clientId) {
      where.clientId = query.clientId
    }
    if (query.documentType) where.documentType = query.documentType
    if (query.processingStatus) where.processingStatus = query.processingStatus

    const [items, total] = await this.documents.findAndCount({
      where,
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    })
    return { items, total, page, limit }
  }

  async upload(
    dto: UploadDocumentDto,
    file: Express.Multer.File | undefined,
    user: AuthUser,
  ): Promise<Document> {
    if (!file) throw new BadRequestException('Arquivo obrigatório')
    const clientId = this.resolveClientId(dto.clientId, user)
    const stored = await this.storage.save(
      { originalname: file.originalname, buffer: file.buffer, mimetype: file.mimetype },
      clientId,
    )

    const created = this.documents.create({
      clientId,
      originalName: file.originalname,
      storagePath: stored.path,
      mimeType: file.mimetype,
      sizeBytes: file.size,
      documentType: dto.documentType,
      processingStatus: 'PENDENTE',
      uploadedById: user.id,
      isDeleted: false,
    })
    return this.documents.save(created)
  }

  async getById(id: string, user: AuthUser): Promise<Document> {
    const doc = await this.documents.findOne({ where: { id, isDeleted: false } })
    if (!doc) throw new NotFoundException('Documento não encontrado')
    this.assertAccess(doc.clientId, user)
    return doc
  }

  async getDownloadInfo(
    id: string,
    user: AuthUser,
  ): Promise<{ doc: Document; stream: Readable }> {
    const doc = await this.getById(id, user)
    const stream = this.storage.readStream(doc.storagePath)
    return { doc, stream }
  }

  async update(id: string, dto: UpdateDocumentDto, user: AuthUser): Promise<Document> {
    const doc = await this.getById(id, user)
    if (dto.documentType) doc.documentType = dto.documentType
    if (dto.processingStatus) doc.processingStatus = dto.processingStatus
    return this.documents.save(doc)
  }

  async softDelete(id: string, user: AuthUser): Promise<void> {
    const doc = await this.getById(id, user)
    doc.isDeleted = true
    await this.documents.save(doc)
  }

  private resolveClientId(dtoClientId: string, user: AuthUser): string {
    if (user.role === 'CLIENT') {
      if (!user.clientId) throw new ForbiddenException('Usuário CLIENT sem cliente associado')
      return user.clientId
    }
    return dtoClientId
  }

  private assertAccess(clientId: string, user: AuthUser): void {
    if (user.role === 'CLIENT' && user.clientId !== clientId) {
      throw new ForbiddenException('Sem acesso ao documento')
    }
  }
}
