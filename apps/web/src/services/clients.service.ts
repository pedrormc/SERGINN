import { api } from './api'
import type { Client } from '@/types'

export async function listClients(): Promise<Client[]> {
  const { data } = await api.get<Client[]>('/clients')
  return data
}

export async function getClient(id: string): Promise<Client> {
  const { data } = await api.get<Client>(`/clients/${id}`)
  return data
}

export interface ClientSummary {
  totalPayable: number
  totalReceivable: number
  overduePayable: number
  overdueReceivable: number
  balance: number
}

export async function getClientSummary(id: string): Promise<ClientSummary> {
  const { data } = await api.get<ClientSummary>(`/clients/${id}/summary`)
  return data
}

export async function createClient(payload: Partial<Client>): Promise<Client> {
  const { data } = await api.post<Client>('/clients', payload)
  return data
}

export async function updateClient(id: string, payload: Partial<Client>): Promise<Client> {
  const { data } = await api.patch<Client>(`/clients/${id}`, payload)
  return data
}

export async function deleteClient(id: string): Promise<void> {
  await api.delete(`/clients/${id}`)
}
