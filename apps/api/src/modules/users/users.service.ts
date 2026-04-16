import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { FindOptionsWhere, Repository } from 'typeorm'
import * as bcrypt from 'bcrypt'
import { User } from './user.entity'
import { CreateUserDto } from './dto/create-user.dto'
import { UpdateUserDto } from './dto/update-user.dto'
import { ListUsersQuery } from './dto/list-users.query'

export interface PublicUser {
  id: string
  email: string
  name: string
  role: 'ADMIN' | 'CLIENT'
  clientId: string | null
  avatarUrl: string | null
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}

export interface PaginatedUsers {
  items: PublicUser[]
  total: number
  page: number
  limit: number
}

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
  ) {}

  async list(query: ListUsersQuery): Promise<PaginatedUsers> {
    const page = query.page && query.page > 0 ? query.page : 1
    const limit = query.limit && query.limit > 0 ? query.limit : 20

    const where: FindOptionsWhere<User> = {}
    if (query.role) where.role = query.role
    if (typeof query.isActive === 'boolean') where.isActive = query.isActive

    const [items, total] = await this.users.findAndCount({
      where,
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    })

    return {
      items: items.map((u) => this.toPublic(u)),
      total,
      page,
      limit,
    }
  }

  async create(dto: CreateUserDto): Promise<PublicUser> {
    const email = dto.email.trim().toLowerCase()
    const existing = await this.users.findOne({ where: { email } })
    if (existing) throw new ConflictException('E-mail já cadastrado')

    if (dto.role === 'CLIENT' && !dto.clientId) {
      throw new BadRequestException('clientId é obrigatório para usuários CLIENT')
    }

    const passwordHash = await bcrypt.hash(dto.password, 12)
    const created = this.users.create({
      email,
      passwordHash,
      refreshTokenHash: null,
      role: dto.role,
      name: dto.name,
      avatarUrl: dto.avatarUrl ?? null,
      isActive: dto.isActive ?? true,
      clientId: dto.clientId ?? null,
    })
    const saved = await this.users.save(created)
    return this.toPublic(saved)
  }

  async getById(id: string): Promise<PublicUser> {
    const user = await this.users.findOne({ where: { id } })
    if (!user) throw new NotFoundException('Usuário não encontrado')
    return this.toPublic(user)
  }

  async update(id: string, dto: UpdateUserDto): Promise<PublicUser> {
    const user = await this.users.findOne({ where: { id } })
    if (!user) throw new NotFoundException('Usuário não encontrado')

    if (dto.email && dto.email.toLowerCase() !== user.email) {
      const email = dto.email.trim().toLowerCase()
      const dup = await this.users.findOne({ where: { email } })
      if (dup && dup.id !== id) throw new ConflictException('E-mail já cadastrado')
      user.email = email
    }
    if (typeof dto.name === 'string') user.name = dto.name
    if (dto.role) user.role = dto.role
    if (dto.clientId !== undefined) user.clientId = dto.clientId
    if (dto.avatarUrl !== undefined) user.avatarUrl = dto.avatarUrl
    if (typeof dto.isActive === 'boolean') user.isActive = dto.isActive

    const saved = await this.users.save(user)
    return this.toPublic(saved)
  }

  async softDelete(id: string): Promise<void> {
    const user = await this.users.findOne({ where: { id } })
    if (!user) throw new NotFoundException('Usuário não encontrado')
    user.isActive = false
    user.refreshTokenHash = null
    await this.users.save(user)
  }

  async adminResetPassword(id: string, newPassword: string): Promise<void> {
    const user = await this.users.findOne({ where: { id } })
    if (!user) throw new NotFoundException('Usuário não encontrado')
    user.passwordHash = await bcrypt.hash(newPassword, 12)
    user.refreshTokenHash = null
    await this.users.save(user)
  }

  private toPublic(user: User): PublicUser {
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      clientId: user.clientId,
      avatarUrl: user.avatarUrl,
      isActive: user.isActive,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    }
  }
}
