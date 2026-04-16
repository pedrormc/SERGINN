import { api } from './api'
import { useAuthStore } from '@/store/auth.store'
import type { AuthUser } from '@/types'

interface LoginResponse {
  accessToken: string
  user: AuthUser
}

export async function login(email: string, password: string): Promise<AuthUser> {
  const { data } = await api.post<LoginResponse>('/auth/login', { email, password })
  useAuthStore.getState().setAuth(data.user, data.accessToken)
  return data.user
}

export async function logout(): Promise<void> {
  try {
    await api.post('/auth/logout')
  } finally {
    useAuthStore.getState().reset()
  }
}

export async function forgotPassword(email: string): Promise<{ message: string }> {
  const { data } = await api.post<{ message: string }>('/auth/forgot-password', { email })
  return data
}

export async function resetPassword(token: string, newPassword: string): Promise<{ message: string }> {
  const { data } = await api.post<{ message: string }>('/auth/reset-password', { token, newPassword })
  return data
}

export async function bootstrapSession(): Promise<AuthUser | null> {
  try {
    const { data } = await api.post<{ accessToken: string }>('/auth/refresh')
    useAuthStore.getState().setAccessToken(data.accessToken)
    // Fetch user profile
    const me = await api.get<AuthUser>('/users/me').catch(() => null)
    if (me?.data) useAuthStore.getState().setUser(me.data)
    return me?.data ?? null
  } catch {
    useAuthStore.getState().reset()
    return null
  }
}
