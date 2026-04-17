import { describe, it, expect, vi, beforeEach } from 'vitest'
import { login, logout, forgotPassword, resetPassword, bootstrapSession } from './auth.service'
import { api } from './api'
import { useAuthStore } from '@/store/auth.store'
import type { AuthUser } from '@/types'

vi.mock('./api', () => ({
  api: {
    post: vi.fn(),
    get: vi.fn(),
  },
}))

const mockUser: AuthUser = {
  id: 'u-1',
  email: 'a@a.com',
  name: 'Ana',
  role: 'ADMIN',
  clientId: null,
  avatarUrl: null,
}

describe('auth.service', () => {
  beforeEach(() => {
    useAuthStore.getState().reset()
    vi.clearAllMocks()
  })

  it('login chama /auth/login, seta store e retorna user', async () => {
    vi.mocked(api.post).mockResolvedValue({ data: { accessToken: 'tok-1', user: mockUser } })
    const result = await login('a@a.com', 'senha')
    expect(api.post).toHaveBeenCalledWith('/auth/login', { email: 'a@a.com', password: 'senha' })
    expect(result).toEqual(mockUser)
    const store = useAuthStore.getState()
    expect(store.accessToken).toBe('tok-1')
    expect(store.user).toEqual(mockUser)
    expect(store.isAuthenticated).toBe(true)
  })

  it('logout chama /auth/logout e reseta store mesmo se request falhar', async () => {
    useAuthStore.getState().setAuth(mockUser, 'tok')
    vi.mocked(api.post).mockRejectedValue(new Error('network'))
    await expect(logout()).rejects.toThrow('network')
    expect(api.post).toHaveBeenCalledWith('/auth/logout')
    expect(useAuthStore.getState().isAuthenticated).toBe(false)
  })

  it('logout bem-sucedido também reseta store', async () => {
    useAuthStore.getState().setAuth(mockUser, 'tok')
    vi.mocked(api.post).mockResolvedValue({ data: {} })
    await logout()
    expect(useAuthStore.getState().user).toBeNull()
  })

  it('forgotPassword envia email e retorna mensagem', async () => {
    vi.mocked(api.post).mockResolvedValue({ data: { message: 'Enviado' } })
    const result = await forgotPassword('x@x.com')
    expect(api.post).toHaveBeenCalledWith('/auth/forgot-password', { email: 'x@x.com' })
    expect(result.message).toBe('Enviado')
  })

  it('resetPassword envia token + newPassword', async () => {
    vi.mocked(api.post).mockResolvedValue({ data: { message: 'Senha alterada' } })
    const result = await resetPassword('tok-reset', 'Nova@123')
    expect(api.post).toHaveBeenCalledWith('/auth/reset-password', {
      token: 'tok-reset',
      newPassword: 'Nova@123',
    })
    expect(result.message).toBe('Senha alterada')
  })

  it('bootstrapSession com refresh válido + users/me popula store', async () => {
    vi.mocked(api.post).mockResolvedValue({ data: { accessToken: 'new-tok' } })
    vi.mocked(api.get).mockResolvedValue({ data: mockUser })
    const result = await bootstrapSession()
    expect(api.post).toHaveBeenCalledWith('/auth/refresh')
    expect(api.get).toHaveBeenCalledWith('/users/me')
    expect(result).toEqual(mockUser)
    expect(useAuthStore.getState().user).toEqual(mockUser)
  })

  it('bootstrapSession com refresh falhando reseta store', async () => {
    useAuthStore.getState().setAuth(mockUser, 'tok')
    vi.mocked(api.post).mockRejectedValue(new Error('no-refresh'))
    const result = await bootstrapSession()
    expect(result).toBeNull()
    expect(useAuthStore.getState().isAuthenticated).toBe(false)
  })

  it('bootstrapSession com refresh OK mas /users/me falhando retorna null', async () => {
    vi.mocked(api.post).mockResolvedValue({ data: { accessToken: 'tok2' } })
    vi.mocked(api.get).mockRejectedValue(new Error('no-me'))
    const result = await bootstrapSession()
    expect(result).toBeNull()
    expect(useAuthStore.getState().accessToken).toBe('tok2')
  })
})
