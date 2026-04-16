import { Injectable, NotFoundException } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { Between, In, Repository } from 'typeorm'
import { Transaction } from '../transactions/transaction.entity'
import { Client } from '../clients/client.entity'

export interface DreRow {
  label: string
  amount: number
  isTotal?: boolean
}

export interface DreSection {
  title: string
  rows: DreRow[]
}

export interface Dre {
  month: string
  sections: DreSection[]
}

export interface AgingBucket {
  label: string
  amount: number
  count: number
}

export interface AgingReport {
  buckets: AgingBucket[]
  total: number
}

export interface HealthReport {
  score: number
  status: 'SAUDAVEL' | 'ALERTA' | 'CRITICO'
  trend: 'UP' | 'STABLE' | 'DOWN'
  factors: { label: string; impact: number }[]
}

const COST_CATEGORIES = ['FORNECEDORES', 'INSUMOS']

@Injectable()
export class ReportsService {
  constructor(
    @InjectRepository(Transaction) private readonly transactions: Repository<Transaction>,
    @InjectRepository(Client) private readonly clients: Repository<Client>,
  ) {}

  async getDre(clientId: string, month: string | undefined): Promise<Dre> {
    const targetMonth = month ?? currentMonth()
    const { start, end } = monthRange(targetMonth)

    const paidRows = await this.transactions.find({
      where: {
        clientId,
        status: 'PAGO',
        paidAt: Between(toDateStr(start), toDateStr(end)),
      },
    })

    let receitaBruta = 0
    let custos = 0
    let despesas = 0

    for (const tx of paidRows) {
      const amount = Number(tx.amount)
      if (tx.type === 'RECEIVABLE') {
        receitaBruta += amount
      } else {
        const category = (tx.category ?? '').toUpperCase()
        if (COST_CATEGORIES.includes(category)) custos += amount
        else despesas += amount
      }
    }

    const deducoes = 0
    const receitaLiquida = receitaBruta - deducoes
    const ebitda = receitaLiquida - custos - despesas
    const resultadoLiquido = ebitda

    return {
      month: targetMonth,
      sections: [
        {
          title: 'Receita',
          rows: [
            { label: 'Receita Bruta', amount: receitaBruta },
            { label: 'Deduções', amount: -deducoes },
            { label: 'Receita Líquida', amount: receitaLiquida, isTotal: true },
          ],
        },
        {
          title: 'Custos',
          rows: [
            { label: 'Custos (Fornecedores/Insumos)', amount: -custos },
            { label: 'Lucro Bruto', amount: receitaLiquida - custos, isTotal: true },
          ],
        },
        {
          title: 'Despesas Operacionais',
          rows: [
            { label: 'Despesas Operacionais', amount: -despesas },
            { label: 'EBITDA', amount: ebitda, isTotal: true },
          ],
        },
        {
          title: 'Resultado',
          rows: [{ label: 'Resultado Líquido', amount: resultadoLiquido, isTotal: true }],
        },
      ],
    }
  }

  async getAging(clientId: string): Promise<AgingReport> {
    const rows = await this.transactions.find({
      where: {
        clientId,
        type: 'RECEIVABLE',
        status: In(['PENDENTE', 'ATRASO']),
      },
    })

    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const bucketDefs: { label: string; min: number; max: number }[] = [
      { label: '0-15', min: 0, max: 15 },
      { label: '16-30', min: 16, max: 30 },
      { label: '31-60', min: 31, max: 60 },
      { label: '61-90', min: 61, max: 90 },
      { label: '90+', min: 91, max: Number.MAX_SAFE_INTEGER },
    ]
    const buckets: AgingBucket[] = bucketDefs.map((b) => ({ label: b.label, amount: 0, count: 0 }))
    let total = 0

    for (const tx of rows) {
      const due = new Date(`${tx.dueDate}T00:00:00.000Z`)
      const diffDays = Math.floor((today.getTime() - due.getTime()) / (1000 * 60 * 60 * 24))
      const daysLate = diffDays > 0 ? diffDays : 0
      const idx = bucketDefs.findIndex((b) => daysLate >= b.min && daysLate <= b.max)
      if (idx < 0) continue
      const amount = Number(tx.amount)
      buckets[idx].amount += amount
      buckets[idx].count += 1
      total += amount
    }

    return { buckets, total }
  }

  async getHealth(clientId: string): Promise<HealthReport> {
    const client = await this.clients.findOne({ where: { id: clientId } })
    if (!client) throw new NotFoundException('Cliente não encontrado')
    return {
      score: client.healthScore,
      status: client.healthStatus,
      trend: 'STABLE',
      factors: [
        { label: 'Conciliação em dia', impact: 10 },
        { label: 'Documentos pendentes', impact: -5 },
      ],
    }
  }
}

function currentMonth(): string {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}

function monthRange(month: string): { start: Date; end: Date } {
  const [yearStr, monthStr] = month.split('-')
  const year = Number(yearStr)
  const m = Number(monthStr)
  const start = new Date(Date.UTC(year, m - 1, 1, 0, 0, 0, 0))
  const end = new Date(Date.UTC(year, m, 0, 23, 59, 59, 999))
  return { start, end }
}

function toDateStr(d: Date): string {
  return d.toISOString().slice(0, 10)
}
