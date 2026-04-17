import { describe, it, expect, beforeEach } from 'vitest'
import { useAuthStore } from './auth.store'
import type { AuthUser } from '@/types'

const mockUser: AuthUser = {
  id: 'u-1',
  email: 'a@a.com',
  name: 'Ana',
  role: 'ADMIN',
  clientId: null,
  avatarUrl: null,
}

describe('useAuthStore', () => {
  beforeEach(() => {
    useAuthStore.getState().reset()
  })

  it('estado inicial é deslogado', () => {
    const s = useAuthStore.getState()
    expect(s.user).toBeNull()
    expect(s.accessToken).toBeNull()
    expect(s.isAuthenticated).toBe(false)
  })

  it('setAuth popula user, token e isAuthenticated=true', () => {
    useAuthStore.getState().setAuth(mockUser, 'tok-1')
    const s = useAuthStore.getState()
    expect(s.user).toEqual(mockUser)
    expect(s.accessToken).toBe('tok-1')
    expect(s.isAuthenticated).toBe(true)
  })

  it('setAccessToken atualiza token e mantém isAuthenticated=true', () => {
    useAuthStore.getState().setAccessToken('tok-2')
    const s = useAuthStore.getState()
    expect(s.accessToken).toBe('tok-2')
    expect(s.isAuthenticated).toBe(true)
  })

  it('setUser atualiza apenas user', () => {
    useAuthStore.getState().setUser(mockUser)
    expect(useAuthStore.getState().user).toEqual(mockUser)
  })

  it('reset limpa tudo', () => {
    useAuthStore.getState().setAuth(mockUser, 'tok')
    useAuthStore.getState().reset()
    const s = useAuthStore.getState()
    expect(s.user).toBeNull()
    expect(s.accessToken).toBeNull()
    expect(s.isAuthenticated).toBe(false)
  })

  it('setAuth não muta o objeto original (imutabilidade do state)', () => {
    const before = useAuthStore.getState()
    useAuthStore.getState().setAuth(mockUser, 'tok')
    const after = useAuthStore.getState()
    expect(before.user).toBeNull()
    expect(after.user).toEqual(mockUser)
  })
})
