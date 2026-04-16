import { api } from './api'
import type { AuthUser } from '@/types'

export interface AdminUser extends AuthUser {
  isActive: boolean
  createdAt: string
}

export async function listUsers(): Promise<AdminUser[]> {
  const { data } = await api.get<AdminUser[]>('/users')
  return data
}

export async function createUser(payload: Partial<AdminUser> & { password: string }): Promise<AdminUser> {
  const { data } = await api.post<AdminUser>('/users', payload)
  return data
}

export async function updateUser(id: string, payload: Partial<AdminUser>): Promise<AdminUser> {
  const { data } = await api.patch<AdminUser>(`/users/${id}`, payload)
  return data
}

export async function deleteUser(id: string): Promise<void> {
  await api.delete(`/users/${id}`)
}

export async function me(): Promise<AuthUser> {
  const { data } = await api.get<AuthUser>('/users/me')
  return data
}
