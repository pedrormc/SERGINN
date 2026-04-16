import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { Between, FindOptionsWhere, In, Repository } from 'typeorm'
import { Transaction, TransactionStatus } from './transaction.entity'
import { CreateTransactionDto } from './dto/create-transaction.dto'
import { UpdateTransactionDto } from './dto/update-transaction.dto'
import { ListTransactionsQuery } from './dto/list-transactions.query'
import { AuthUser } from '../../common/decorators/current-user.decorator'

export interface PaginatedTransactions {
  items: Transaction[]
  total: number
  page: number
  limit: number
}

export interface TransactionsSummary {
  byStatus: Record<TransactionStatus, { count: number; amount: number }>
  totals: {
    payable: number
    receivable: number
  }
}

const ALL_STATUSES: TransactionStatus[] = [
  'PENDENTE',
  'AGUARDANDO_APROVACAO',
  'APROVADO',
  'PAGO',
  'ATRASO',
  'CANCELADO',
]

@Injectable()
export class TransactionsService {
  constructor(
    @InjectRepository(Transaction) private readonly transactions: Repository<Transaction>,
  ) {}

  async list(query: ListTransactionsQuery, user: AuthUser): Promise<PaginatedTransactions> {
    const page = query.page && query.page > 0 ? query.page : 1
    const limit = query.limit && query.limit > 0 ? query.limit : 20

    const where: FindOptionsWhere<Transaction> = {}

    if (user.role === 'CLIENT') {
      if (!user.clientId) return { items: [], total: 0, page, limit }
      where.clientId = user.clientId
    } else if (query.clientId) {
      where.clientId = query.clientId
    }

    if (query.type) where.type = query.type
    if (query.status) where.status = query.status
    if (query.startDate && query.endDate) {
      where.dueDate = Between(query.startDate, query.endDate)
    } else if (query.startDate) {
      where.dueDate = Between(query.startDate, '9999-12-31')
    } else if (query.endDate) {
      where.dueDate = Between('1900-01-01', query.endDate)
    }

    const [items, total] = await this.transactions.findAndCount({
      where,
      order: { dueDate: 'DESC', createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    })
    return { items, total, page, limit }
  }

  async create(dto: CreateTransactionDto, user: AuthUser): Promise<Transaction> {
    if (user.role === 'CLIENT') {
      if (!user.clientId) {
        throw new ForbiddenException('Usuário CLIENT sem cliente associado')
      }
      if (user.clientId !== dto.clientId) {
        throw new ForbiddenException('CLIENT só pode criar lançamentos para seu cliente')
      }
    }
    const clientId = dto.clientId
    const created = this.transactions.create({
      type: dto.type,
      description: dto.description,
      counterparty: dto.counterparty ?? null,
      amount: dto.amount,
      dueDate: dto.dueDate,
      paidAt: null,
      status: dto.status ?? 'PENDENTE',
      category: dto.category ?? null,
      costCenter: dto.costCenter ?? null,
      documentUrl: dto.documentUrl ?? null,
      approvedById: null,
      approvedAt: null,
      clientId,
    })
    return this.transactions.save(created)
  }

  async getById(id: string, user: AuthUser): Promise<Transaction> {
    const tx = await this.transactions.findOne({ where: { id } })
    if (!tx) throw new NotFoundException('Lançamento não encontrado')
    this.assertClientAccess(tx.clientId, user)
    return tx
  }

  async update(id: string, dto: UpdateTransactionDto, user: AuthUser): Promise<Transaction> {
    const tx = await this.getById(id, user)
    if (dto.type) tx.type = dto.type
    if (typeof dto.description === 'string') tx.description = dto.description
    if (dto.counterparty !== undefined) tx.counterparty = dto.counterparty
    if (typeof dto.amount === 'number') tx.amount = dto.amount
    if (dto.dueDate) tx.dueDate = dto.dueDate
    if (dto.status) tx.status = dto.status
    if (dto.category !== undefined) tx.category = dto.category
    if (dto.costCenter !== undefined) tx.costCenter = dto.costCenter
    if (dto.documentUrl !== undefined) tx.documentUrl = dto.documentUrl
    return this.transactions.save(tx)
  }

  async remove(id: string, user: AuthUser): Promise<void> {
    const tx = await this.getById(id, user)
    await this.transactions.remove(tx)
  }

  async approve(id: string, user: AuthUser): Promise<Transaction> {
    const tx = await this.getById(id, user)
    if (tx.status === 'PAGO' || tx.status === 'CANCELADO') {
      throw new BadRequestException('Lançamento não pode ser aprovado neste status')
    }
    tx.status = 'APROVADO'
    tx.approvedById = user.id
    tx.approvedAt = new Date()
    return this.transactions.save(tx)
  }

  async reject(id: string, user: AuthUser): Promise<Transaction> {
    const tx = await this.getById(id, user)
    if (tx.status === 'PAGO') {
      throw new BadRequestException('Lançamento já pago não pode ser rejeitado')
    }
    tx.status = 'CANCELADO'
    tx.approvedById = user.id
    tx.approvedAt = new Date()
    return this.transactions.save(tx)
  }

  async pay(id: string, user: AuthUser): Promise<Transaction> {
    if (user.role !== 'ADMIN') {
      throw new ForbiddenException('Apenas ADMIN pode marcar como PAGO')
    }
    const tx = await this.getById(id, user)
    if (tx.status === 'CANCELADO') {
      throw new BadRequestException('Lançamento cancelado não pode ser pago')
    }
    tx.status = 'PAGO'
    tx.paidAt = new Date().toISOString().slice(0, 10)
    return this.transactions.save(tx)
  }

  async bulkApprove(ids: string[], user: AuthUser): Promise<{ approved: string[]; skipped: string[] }> {
    const approved: string[] = []
    const skipped: string[] = []
    const rows = await this.transactions.find({ where: { id: In(ids) } })
    for (const tx of rows) {
      if (user.role === 'CLIENT' && tx.clientId !== user.clientId) {
        skipped.push(tx.id)
        continue
      }
      if (tx.status === 'PAGO' || tx.status === 'CANCELADO') {
        skipped.push(tx.id)
        continue
      }
      tx.status = 'APROVADO'
      tx.approvedById = user.id
      tx.approvedAt = new Date()
      await this.transactions.save(tx)
      approved.push(tx.id)
    }
    return { approved, skipped }
  }

  async summary(clientId: string | undefined, user: AuthUser): Promise<TransactionsSummary> {
    const qb = this.transactions
      .createQueryBuilder('t')
      .select('t.type', 'type')
      .addSelect('t.status', 'status')
      .addSelect('COUNT(*)', 'count')
      .addSelect('COALESCE(SUM(t.amount), 0)', 'sum')
      .groupBy('t.type')
      .addGroupBy('t.status')

    if (user.role === 'CLIENT') {
      if (!user.clientId) {
        return this.emptySummary()
      }
      qb.where('t.client_id = :cid', { cid: user.clientId })
    } else if (clientId) {
      qb.where('t.client_id = :cid', { cid: clientId })
    }

    const rows = await qb.getRawMany<{
      type: 'PAYABLE' | 'RECEIVABLE'
      status: TransactionStatus
      count: string
      sum: string
    }>()

    const byStatus = this.emptyByStatus()
    let payable = 0
    let receivable = 0

    for (const r of rows) {
      const amount = Number(r.sum)
      const count = Number(r.count)
      byStatus[r.status].count += count
      byStatus[r.status].amount += amount
      if (r.type === 'PAYABLE') payable += amount
      else receivable += amount
    }

    return { byStatus, totals: { payable, receivable } }
  }

  private emptyByStatus(): Record<TransactionStatus, { count: number; amount: number }> {
    const base = {} as Record<TransactionStatus, { count: number; amount: number }>
    for (const status of ALL_STATUSES) {
      base[status] = { count: 0, amount: 0 }
    }
    return base
  }

  private emptySummary(): TransactionsSummary {
    return {
      byStatus: this.emptyByStatus(),
      totals: { payable: 0, receivable: 0 },
    }
  }

  private assertClientAccess(clientId: string, user: AuthUser): void {
    if (user.role === 'CLIENT' && user.clientId !== clientId) {
      throw new ForbiddenException('Sem acesso a esse lançamento')
    }
  }
}
