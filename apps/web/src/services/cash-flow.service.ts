import { api } from './api'

export interface CashFlowSeries {
  labels: string[]
  realized: { inflow: number[]; outflow: number[] }
  projected: { inflow: number[]; outflow: number[] }
}

export async function getCashFlow(
  clientId: string,
  params: { period?: 'weekly' | 'monthly'; startDate?: string; endDate?: string } = {},
): Promise<CashFlowSeries> {
  const { data } = await api.get<CashFlowSeries>(`/cash-flow/${clientId}`, { params })
  return data
}

export interface CashFlowSummary {
  currentBalance: number
  forecast30d: number
  inflow30d: number
  outflow30d: number
  deltaVsLastMonth: number
}

export async function getCashFlowSummary(clientId: string): Promise<CashFlowSummary> {
  const { data } = await api.get<CashFlowSummary>(`/cash-flow/${clientId}/summary`)
  return data
}

export interface CashFlowProjection {
  weeks: Array<{ weekStart: string; inflow: number; outflow: number; net: number; cumulative: number }>
}

export async function getCashFlowProjection(clientId: string): Promise<CashFlowProjection> {
  const { data } = await api.get<CashFlowProjection>(`/cash-flow/${clientId}/projection`)
  return data
}
