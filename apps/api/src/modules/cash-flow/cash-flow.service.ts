import { ForbiddenException, Injectable } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { Between, In, Repository } from 'typeorm'
import { Transaction } from '../transactions/transaction.entity'
import { CashFlowQuery } from './dto/cash-flow.query'
import { AuthUser } from '../../common/decorators/current-user.decorator'

export interface CashFlowSeries {
  labels: string[]
  realized: { inflow: number[]; outflow: number[] }
  projected: { inflow: number[]; outflow: number[] }
}

export interface CashFlowSummary {
  currentBalance: number
  forecast30d: number
  inflow30d: number
  outflow30d: number
  deltaVsLastMonth: number
}

export interface CashFlowProjectionWeek {
  weekStart: string
  inflow: number
  outflow: number
  net: number
  cumulative: number
}

const UPCOMING_STATUSES = ['PENDENTE', 'AGUARDANDO_APROVACAO', 'APROVADO']

@Injectable()
export class CashFlowService {
  constructor(@InjectRepository(Transaction) private readonly transactions: Repository<Transaction>) {}

  async getSeries(clientId: string, query: CashFlowQuery, user: AuthUser): Promise<CashFlowSeries> {
    const resolvedClient = this.resolveClientId(clientId, user)
    const period = query.period ?? 'weekly'
    const { start, end } = this.resolveRange(query, period)

    const rows = await this.transactions.find({
      where: [
        {
          clientId: resolvedClient,
          status: 'PAGO',
          paidAt: Between(this.toDateStr(start), this.toDateStr(end)),
        },
        {
          clientId: resolvedClient,
          status: In(UPCOMING_STATUSES),
          dueDate: Between(this.toDateStr(start), this.toDateStr(end)),
        },
      ],
    })

    const buckets = this.buildBuckets(start, end, period)
    const labels = buckets.map((b) => this.labelFor(b.start, period))
    const realizedInflow = new Array<number>(buckets.length).fill(0)
    const realizedOutflow = new Array<number>(buckets.length).fill(0)
    const projectedInflow = new Array<number>(buckets.length).fill(0)
    const projectedOutflow = new Array<number>(buckets.length).fill(0)

    for (const tx of rows) {
      const amount = Number(tx.amount)
      const refDate =
        tx.status === 'PAGO' && tx.paidAt
          ? new Date(`${tx.paidAt}T00:00:00.000Z`)
          : new Date(`${tx.dueDate}T00:00:00.000Z`)
      const idx = this.bucketIndex(buckets, refDate)
      if (idx < 0) continue
      const isRealized = tx.status === 'PAGO'
      if (tx.type === 'RECEIVABLE') {
        if (isRealized) realizedInflow[idx] += amount
        else projectedInflow[idx] += amount
      } else {
        if (isRealized) realizedOutflow[idx] += amount
        else projectedOutflow[idx] += amount
      }
    }

    return {
      labels,
      realized: { inflow: realizedInflow, outflow: realizedOutflow },
      projected: { inflow: projectedInflow, outflow: projectedOutflow },
    }
  }

  async getSummary(clientId: string, user: AuthUser): Promise<CashFlowSummary> {
    const resolvedClient = this.resolveClientId(clientId, user)
    const now = new Date()
    const in30 = addDays(now, 30)
    const lastMonthStart = new Date(now)
    lastMonthStart.setMonth(lastMonthStart.getMonth() - 1)
    lastMonthStart.setDate(1)
    const lastMonthEnd = new Date(now)
    lastMonthEnd.setDate(0)

    const balanceRow = await this.transactions
      .createQueryBuilder('t')
      .select('COALESCE(SUM(CASE WHEN t.type = :r THEN t.amount ELSE -t.amount END), 0)', 'balance')
      .where('t.client_id = :cid', { cid: resolvedClient })
      .andWhere('t.status = :paid', { paid: 'PAGO' })
      .setParameter('r', 'RECEIVABLE')
      .getRawOne<{ balance: string }>()

    const projectionRow = await this.transactions
      .createQueryBuilder('t')
      .select('COALESCE(SUM(CASE WHEN t.type = :r THEN t.amount ELSE -t.amount END), 0)', 'delta')
      .where('t.client_id = :cid', { cid: resolvedClient })
      .andWhere('t.due_date BETWEEN :s AND :e', {
        s: this.toDateStr(now),
        e: this.toDateStr(in30),
      })
      .andWhere('t.status IN (:...sts)', { sts: UPCOMING_STATUSES })
      .setParameter('r', 'RECEIVABLE')
      .getRawOne<{ delta: string }>()

    const inflow30Row = await this.transactions
      .createQueryBuilder('t')
      .select('COALESCE(SUM(t.amount), 0)', 'total')
      .where('t.client_id = :cid', { cid: resolvedClient })
      .andWhere('t.type = :rtype', { rtype: 'RECEIVABLE' })
      .andWhere('t.due_date BETWEEN :s AND :e', {
        s: this.toDateStr(now),
        e: this.toDateStr(in30),
      })
      .andWhere('t.status IN (:...sts)', { sts: UPCOMING_STATUSES })
      .getRawOne<{ total: string }>()

    const outflow30Row = await this.transactions
      .createQueryBuilder('t')
      .select('COALESCE(SUM(t.amount), 0)', 'total')
      .where('t.client_id = :cid', { cid: resolvedClient })
      .andWhere('t.type = :ptype', { ptype: 'PAYABLE' })
      .andWhere('t.due_date BETWEEN :s AND :e', {
        s: this.toDateStr(now),
        e: this.toDateStr(in30),
      })
      .andWhere('t.status IN (:...sts)', { sts: UPCOMING_STATUSES })
      .getRawOne<{ total: string }>()

    const lastMonthRow = await this.transactions
      .createQueryBuilder('t')
      .select('COALESCE(SUM(CASE WHEN t.type = :r THEN t.amount ELSE -t.amount END), 0)', 'delta')
      .where('t.client_id = :cid', { cid: resolvedClient })
      .andWhere('t.status = :paid', { paid: 'PAGO' })
      .andWhere('t.paid_at BETWEEN :s AND :e', {
        s: this.toDateStr(lastMonthStart),
        e: this.toDateStr(lastMonthEnd),
      })
      .setParameter('r', 'RECEIVABLE')
      .getRawOne<{ delta: string }>()

    const currentMonthStart = new Date(now)
    currentMonthStart.setDate(1)
    const currentMonthRow = await this.transactions
      .createQueryBuilder('t')
      .select('COALESCE(SUM(CASE WHEN t.type = :r THEN t.amount ELSE -t.amount END), 0)', 'delta')
      .where('t.client_id = :cid', { cid: resolvedClient })
      .andWhere('t.status = :paid', { paid: 'PAGO' })
      .andWhere('t.paid_at BETWEEN :s AND :e', {
        s: this.toDateStr(currentMonthStart),
        e: this.toDateStr(now),
      })
      .setParameter('r', 'RECEIVABLE')
      .getRawOne<{ delta: string }>()

    const currentBalance = Number(balanceRow?.balance ?? 0)
    const projectionDelta = Number(projectionRow?.delta ?? 0)
    const inflow30d = Number(inflow30Row?.total ?? 0)
    const outflow30d = Number(outflow30Row?.total ?? 0)
    const lastMonthDelta = Number(lastMonthRow?.delta ?? 0)
    const currentDelta = Number(currentMonthRow?.delta ?? 0)

    return {
      currentBalance,
      forecast30d: currentBalance + projectionDelta,
      inflow30d,
      outflow30d,
      deltaVsLastMonth: currentDelta - lastMonthDelta,
    }
  }

  async getProjection(
    clientId: string,
    user: AuthUser,
  ): Promise<{ weeks: CashFlowProjectionWeek[] }> {
    const resolvedClient = this.resolveClientId(clientId, user)
    const start = startOfWeek(new Date())
    const end = addDays(start, 7 * 13 - 1)

    const rows = await this.transactions.find({
      where: {
        clientId: resolvedClient,
        status: In(UPCOMING_STATUSES),
        dueDate: Between(this.toDateStr(start), this.toDateStr(end)),
      },
    })

    const balanceRow = await this.transactions
      .createQueryBuilder('t')
      .select('COALESCE(SUM(CASE WHEN t.type = :r THEN t.amount ELSE -t.amount END), 0)', 'balance')
      .where('t.client_id = :cid', { cid: resolvedClient })
      .andWhere('t.status = :paid', { paid: 'PAGO' })
      .setParameter('r', 'RECEIVABLE')
      .getRawOne<{ balance: string }>()

    let cumulative = Number(balanceRow?.balance ?? 0)
    const weeks: CashFlowProjectionWeek[] = []
    for (let w = 0; w < 13; w++) {
      const weekStart = addDays(start, w * 7)
      const weekEnd = addDays(weekStart, 6)
      let inflow = 0
      let outflow = 0
      for (const tx of rows) {
        const txDate = new Date(`${tx.dueDate}T00:00:00.000Z`)
        if (txDate < weekStart || txDate > weekEnd) continue
        const amount = Number(tx.amount)
        if (tx.type === 'RECEIVABLE') inflow += amount
        else outflow += amount
      }
      const net = inflow - outflow
      cumulative += net
      weeks.push({
        weekStart: this.toDateStr(weekStart),
        inflow,
        outflow,
        net,
        cumulative,
      })
    }
    return { weeks }
  }

  private resolveClientId(clientId: string, user: AuthUser): string {
    if (user.role === 'CLIENT') {
      if (!user.clientId) throw new ForbiddenException('Usuário CLIENT sem cliente associado')
      if (user.clientId !== clientId) {
        throw new ForbiddenException('CLIENT só pode acessar próprio fluxo de caixa')
      }
      return user.clientId
    }
    return clientId
  }

  private resolveRange(query: CashFlowQuery, period: 'weekly' | 'monthly') {
    if (query.startDate && query.endDate) {
      return {
        start: new Date(`${query.startDate}T00:00:00.000Z`),
        end: new Date(`${query.endDate}T23:59:59.999Z`),
      }
    }
    const end = new Date()
    end.setUTCHours(23, 59, 59, 999)
    const start = new Date(end)
    if (period === 'weekly') {
      start.setUTCDate(start.getUTCDate() - 7 * 11)
    } else {
      start.setUTCMonth(start.getUTCMonth() - 11)
      start.setUTCDate(1)
    }
    start.setUTCHours(0, 0, 0, 0)
    return { start, end }
  }

  private buildBuckets(start: Date, end: Date, period: 'weekly' | 'monthly') {
    const buckets: { start: Date; end: Date }[] = []
    if (period === 'weekly') {
      let cursor = startOfWeek(start)
      while (cursor <= end) {
        const bEnd = addDays(cursor, 6)
        buckets.push({ start: new Date(cursor), end: new Date(bEnd) })
        cursor = addDays(cursor, 7)
      }
    } else {
      const cursor = new Date(start)
      cursor.setUTCDate(1)
      cursor.setUTCHours(0, 0, 0, 0)
      while (cursor <= end) {
        const bStart = new Date(cursor)
        const bEnd = new Date(cursor)
        bEnd.setUTCMonth(bEnd.getUTCMonth() + 1)
        bEnd.setUTCDate(0)
        bEnd.setUTCHours(23, 59, 59, 999)
        buckets.push({ start: bStart, end: bEnd })
        cursor.setUTCMonth(cursor.getUTCMonth() + 1)
      }
    }
    return buckets
  }

  private bucketIndex(buckets: { start: Date; end: Date }[], ref: Date): number {
    for (let i = 0; i < buckets.length; i++) {
      if (ref >= buckets[i].start && ref <= buckets[i].end) return i
    }
    return -1
  }

  private labelFor(start: Date, period: 'weekly' | 'monthly'): string {
    if (period === 'monthly') {
      return `${String(start.getUTCMonth() + 1).padStart(2, '0')}/${start.getUTCFullYear()}`
    }
    return this.toDateStr(start)
  }

  private toDateStr(d: Date): string {
    return d.toISOString().slice(0, 10)
  }
}

function startOfWeek(date: Date): Date {
  const d = new Date(date)
  const day = d.getUTCDay()
  const diff = (day + 6) % 7
  d.setUTCDate(d.getUTCDate() - diff)
  d.setUTCHours(0, 0, 0, 0)
  return d
}

function addDays(date: Date, days: number): Date {
  const d = new Date(date)
  d.setUTCDate(d.getUTCDate() + days)
  return d
}
