import { DataSource } from 'typeorm'
import { BankStatement, EntryType } from '../../modules/reconciliation/bank-statement.entity'
import { SeededClients } from './02-clients.seed'

interface StatementSeed {
  dueOffsetDays: number
  description: string
  amount: number
  entryType: EntryType
  isMatched: boolean
}

const SEEDS: StatementSeed[] = [
  { dueOffsetDays: -8, description: 'Transferência recebida - Cliente A', amount: 12500, entryType: 'CREDIT', isMatched: false },
  { dueOffsetDays: -3, description: 'Débito AWS', amount: 2800, entryType: 'DEBIT', isMatched: false },
  { dueOffsetDays: -2, description: 'Crédito - Cliente B', amount: 8500, entryType: 'CREDIT', isMatched: false },
  { dueOffsetDays: -1, description: 'Folha - transferência', amount: 18000, entryType: 'DEBIT', isMatched: false },
  { dueOffsetDays: -5, description: 'Tarifa bancária', amount: 45, entryType: 'DEBIT', isMatched: false },
  { dueOffsetDays: -4, description: 'Reembolso cliente', amount: 320, entryType: 'CREDIT', isMatched: false },
  { dueOffsetDays: -6, description: 'Pagamento fornecedor X', amount: 1200, entryType: 'DEBIT', isMatched: false },
  { dueOffsetDays: -7, description: 'Depósito Pix', amount: 2400, entryType: 'CREDIT', isMatched: false },
]

export async function seed(dataSource: DataSource, clients: SeededClients): Promise<number> {
  const repo = dataSource.getRepository(BankStatement)

  let created = 0
  for (const s of SEEDS) {
    const statementDate = offsetDateStr(s.dueOffsetDays)
    const exists = await repo.findOne({
      where: {
        clientId: clients.planatel.id,
        bankAccountId: clients.stoneAccountId,
        statementDate,
        description: s.description,
      },
    })
    if (exists) continue

    const stmt = repo.create({
      clientId: clients.planatel.id,
      bankAccountId: clients.stoneAccountId,
      statementDate,
      description: s.description,
      amount: s.amount,
      entryType: s.entryType,
      isMatched: s.isMatched,
      matchId: null,
    })
    await repo.save(stmt)
    created++
  }
  return created
}

function offsetDateStr(days: number): string {
  const d = new Date()
  d.setUTCHours(0, 0, 0, 0)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}
