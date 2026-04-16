import { api } from './api'
import type { Transaction } from '@/types'

export interface BankStatementItem {
  id: string
  clientId: string
  bankAccountId: string
  statementDate: string
  description: string
  amount: number
  entryType: 'CREDIT' | 'DEBIT'
  isMatched: boolean
  matchId: string | null
  createdAt: string
}

export async function getStatements(clientId: string): Promise<BankStatementItem[]> {
  const { data } = await api.get<BankStatementItem[]>(`/reconciliation/${clientId}/statements`)
  return data
}

export async function getUnmatched(
  clientId: string,
): Promise<{ bank: BankStatementItem[]; system: Transaction[] }> {
  const { data } = await api.get<{ bank: BankStatementItem[]; system: Transaction[] }>(
    `/reconciliation/${clientId}/unmatched`,
  )
  return data
}

export async function match(statementId: string, transactionId: string): Promise<{ id: string }> {
  const { data } = await api.post<{ id: string }>('/reconciliation/match', {
    statementId,
    transactionId,
  })
  return data
}

export async function unmatch(id: string): Promise<void> {
  await api.delete(`/reconciliation/match/${id}`)
}

export interface ReconciliationSummary {
  totalStatements: number
  matched: number
  unmatched: number
  matchedPercent: number
  balanceBank: number
  balanceSystem: number
}

export async function getReconciliationSummary(
  clientId: string,
): Promise<ReconciliationSummary> {
  const { data } = await api.get<ReconciliationSummary>(`/reconciliation/${clientId}/summary`)
  return data
}
