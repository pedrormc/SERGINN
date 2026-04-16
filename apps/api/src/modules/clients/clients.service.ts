import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { FindOptionsWhere, Repository } from 'typeorm'
import { Client } from './client.entity'
import { Transaction } from '../transactions/transaction.entity'
import { CreateClientDto } from './dto/create-client.dto'
import { UpdateClientDto } from './dto/update-client.dto'
import { ListClientsQuery } from './dto/list-clients.query'
import { AuthUser } from '../../common/decorators/current-user.decorator'

export interface PaginatedClients {
  items: Client[]
  total: number
  page: number
  limit: number
}

export interface ClientSummary {
  totalPayable: number
  totalReceivable: number
  overduePayable: number
  overdueReceivable: number
  balance: number
}

export interface ClientHealth {
  score: number
  status: 'SAUDAVEL' | 'ALERTA' | 'CRITICO'
  history: { date: string; score: number }[]
}

@Injectable()
export class ClientsService {
  constructor(
    @InjectRepository(Client) private readonly clients: Repository<Client>,
    @InjectRepository(Transaction) private readonly transactions: Repository<Transaction>,
  ) {}

  async list(query: ListClientsQuery, user: AuthUser): Promise<PaginatedClients> {
    const page = query.page && query.page > 0 ? query.page : 1
    const limit = query.limit && query.limit > 0 ? query.limit : 20

    const where: FindOptionsWhere<Client> = {}
    if (user.role === 'CLIENT') {
      if (!user.clientId) {
        return { items: [], total: 0, page, limit }
      }
      where.id = user.clientId
    }
    if (typeof query.isActive === 'boolean') where.isActive = query.isActive
    if (query.healthStatus) where.healthStatus = query.healthStatus
    if (query.plan) where.plan = query.plan
    if (query.segment) where.segment = query.segment

    const [items, total] = await this.clients.findAndCount({
      where,
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    })
    return { items, total, page, limit }
  }

  async create(dto: CreateClientDto): Promise<Client> {
    const cnpj = dto.cnpj.trim()
    const existing = await this.clients.findOne({ where: { cnpj } })
    if (existing) throw new ConflictException('CNPJ já cadastrado')

    const created = this.clients.create({
      companyName: dto.companyName,
      cnpj,
      segment: dto.segment,
      plan: dto.plan,
      mrr: dto.mrr,
      healthStatus: dto.healthStatus ?? 'SAUDAVEL',
      healthScore: dto.healthScore ?? 100,
      analystId: dto.analystId ?? null,
      isActive: dto.isActive ?? true,
    })
    return this.clients.save(created)
  }

  async getById(id: string, user: AuthUser): Promise<Client> {
    this.assertClientAccess(id, user)
    const client = await this.clients.findOne({ where: { id } })
    if (!client) throw new NotFoundException('Cliente não encontrado')
    return client
  }

  async update(id: string, dto: UpdateClientDto): Promise<Client> {
    const client = await this.clients.findOne({ where: { id } })
    if (!client) throw new NotFoundException('Cliente não encontrado')
    if (dto.cnpj && dto.cnpj !== client.cnpj) {
      const dup = await this.clients.findOne({ where: { cnpj: dto.cnpj } })
      if (dup && dup.id !== id) throw new ConflictException('CNPJ já cadastrado')
      client.cnpj = dto.cnpj
    }
    if (typeof dto.companyName === 'string') client.companyName = dto.companyName
    if (typeof dto.segment === 'string') client.segment = dto.segment
    if (dto.plan) client.plan = dto.plan
    if (typeof dto.mrr === 'number') client.mrr = dto.mrr
    if (dto.healthStatus) client.healthStatus = dto.healthStatus
    if (typeof dto.healthScore === 'number') client.healthScore = dto.healthScore
    if (dto.analystId !== undefined) client.analystId = dto.analystId
    if (typeof dto.isActive === 'boolean') client.isActive = dto.isActive
    return this.clients.save(client)
  }

  async softDelete(id: string): Promise<void> {
    const client = await this.clients.findOne({ where: { id } })
    if (!client) throw new NotFoundException('Cliente não encontrado')
    client.isActive = false
    await this.clients.save(client)
  }

  async getSummary(id: string, user: AuthUser): Promise<ClientSummary> {
    this.assertClientAccess(id, user)
    const client = await this.clients.findOne({ where: { id } })
    if (!client) throw new NotFoundException('Cliente não encontrado')

    const rows = await this.transactions
      .createQueryBuilder('t')
      .select('t.type', 'type')
      .addSelect('t.status', 'status')
      .addSelect('COALESCE(SUM(t.amount), 0)', 'sum')
      .where('t.client_id = :id', { id })
      .andWhere('t.status != :cancelled', { cancelled: 'CANCELADO' })
      .groupBy('t.type')
      .addGroupBy('t.status')
      .getRawMany<{ type: 'PAYABLE' | 'RECEIVABLE'; status: string; sum: string }>()

    let totalPayable = 0
    let totalReceivable = 0
    let overduePayable = 0
    let overdueReceivable = 0
    let realizedReceived = 0
    let realizedPaid = 0

    for (const r of rows) {
      const amount = Number(r.sum)
      if (r.type === 'PAYABLE') {
        totalPayable += amount
        if (r.status === 'ATRASO') overduePayable += amount
        if (r.status === 'PAGO') realizedPaid += amount
      } else {
        totalReceivable += amount
        if (r.status === 'ATRASO') overdueReceivable += amount
        if (r.status === 'PAGO') realizedReceived += amount
      }
    }

    const balance = realizedReceived - realizedPaid
    return {
      totalPayable,
      totalReceivable,
      overduePayable,
      overdueReceivable,
      balance,
    }
  }

  async getHealth(id: string, user: AuthUser): Promise<ClientHealth> {
    this.assertClientAccess(id, user)
    const client = await this.clients.findOne({ where: { id } })
    if (!client) throw new NotFoundException('Cliente não encontrado')
    return {
      score: client.healthScore,
      status: client.healthStatus,
      history: [],
    }
  }

  private assertClientAccess(id: string, user: AuthUser): void {
    if (user.role !== 'CLIENT') return
    if (user.clientId !== id) {
      throw new ForbiddenException('Cliente sem permissão para esse recurso')
    }
  }
}
