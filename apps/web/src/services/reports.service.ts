import { api } from './api'

export interface DreRow {
  label: string
  amount: number
  isTotal?: boolean
}

export interface DreSection {
  title: string
  rows: DreRow[]
}

export interface DreReport {
  month: string
  sections: DreSection[]
}

export async function getDre(clientId: string, month: string): Promise<DreReport> {
  const { data } = await api.get<DreReport>(`/reports/dre/${clientId}`, { params: { month } })
  return data
}

export interface AgingReport {
  buckets: Array<{ label: string; amount: number; count: number }>
  total: number
}

export async function getAging(clientId: string): Promise<AgingReport> {
  const { data } = await api.get<AgingReport>(`/reports/aging/${clientId}`)
  return data
}

export interface HealthReport {
  score: number
  status: 'SAUDAVEL' | 'ALERTA' | 'CRITICO'
  trend: 'UP' | 'STABLE' | 'DOWN'
  factors: Array<{ label: string; impact: number }>
}

export async function getHealth(clientId: string): Promise<HealthReport> {
  const { data } = await api.get<HealthReport>(`/reports/health/${clientId}`)
  return data
}

export async function exportDre(
  clientId: string,
  format: 'pdf' | 'xlsx',
  month: string,
): Promise<Blob> {
  const { data } = await api.get<Blob>(`/reports/dre/${clientId}/export`, {
    params: { format, month },
    responseType: 'blob',
  })
  return data
}
