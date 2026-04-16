import { api } from './api'
import type { Paginated, Transaction, TransactionType, TransactionStatus } from '@/types'

export interface TransactionFilters {
  type?: TransactionType
  clientId?: string
  status?: TransactionStatus
  startDate?: string
  endDate?: string
  page?: number
  limit?: number
}

export async function listTransactions(
  filters: TransactionFilters = {},
): Promise<Paginated<Transaction>> {
  const { data } = await api.get<Paginated<Transaction>>('/transactions', { params: filters })
  return data
}

export async function createTransaction(payload: Partial<Transaction>): Promise<Transaction> {
  const { data } = await api.post<Transaction>('/transactions', payload)
  return data
}

export async function approveTransaction(id: string): Promise<Transaction> {
  const { data } = await api.patch<Transaction>(`/transactions/${id}/approve`)
  return data
}

export async function rejectTransaction(id: string): Promise<Transaction> {
  const { data } = await api.patch<Transaction>(`/transactions/${id}/reject`)
  return data
}

export async function payTransaction(id: string): Promise<Transaction> {
  const { data } = await api.patch<Transaction>(`/transactions/${id}/pay`)
  return data
}

export async function bulkApprove(ids: string[]): Promise<{ updated: number }> {
  const { data } = await api.post<{ updated: number }>('/transactions/bulk-approve', { ids })
  return data
}

export interface TransactionSummary {
  PENDENTE: { count: number; amount: number }
  AGUARDANDO_APROVACAO: { count: number; amount: number }
  APROVADO: { count: number; amount: number }
  PAGO: { count: number; amount: number }
  ATRASO: { count: number; amount: number }
  CANCELADO: { count: number; amount: number }
}

export async function getTransactionSummary(clientId?: string): Promise<TransactionSummary> {
  const { data } = await api.get<TransactionSummary>('/transactions/summary', {
    params: { clientId },
  })
  return data
}
