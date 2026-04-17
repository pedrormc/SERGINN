import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { useAuthStore } from '@/store/auth.store'
import { api } from './api'

interface InterceptorHandler {
  fulfilled: (v: unknown) => unknown
  rejected: (err: unknown) => unknown
}

function getRequestHandler(): InterceptorHandler {
  const handlers = (api.interceptors.request as unknown as { handlers: InterceptorHandler[] })
    .handlers
  const found = handlers.find((h) => typeof h?.fulfilled === 'function')
  if (!found) throw new Error('request handler não encontrado')
  return found
}

function getResponseHandler(): InterceptorHandler {
  const handlers = (api.interceptors.response as unknown as { handlers: InterceptorHandler[] })
    .handlers
  const found = handlers.find((h) => typeof h?.rejected === 'function')
  if (!found) throw new Error('response handler não encontrado')
  return found
}

describe('api interceptors', () => {
  beforeEach(() => {
    useAuthStore.getState().reset()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('request interceptor anexa Authorization quando há accessToken', () => {
    useAuthStore.getState().setAuth(
      {
        id: 'u-1',
        email: 'a@a.com',
        name: 'x',
        role: 'ADMIN',
        clientId: null,
        avatarUrl: null,
      },
      'my-token',
    )
    const config = { headers: {} as Record<string, string>, url: '/x' }
    const result = getRequestHandler().fulfilled(config) as typeof config
    expect(result.headers.Authorization).toBe('Bearer my-token')
  })

  it('request interceptor não anexa Authorization quando não há token', () => {
    const config = { headers: {} as Record<string, string>, url: '/x' }
    const result = getRequestHandler().fulfilled(config) as typeof config
    expect(result.headers.Authorization).toBeUndefined()
  })

  it('response interceptor: 401 em /auth/login não chama refresh', async () => {
    const err = {
      config: { url: '/auth/login', headers: {} },
      response: { status: 401, data: {} },
    }
    const postSpy = vi.spyOn(api, 'post')
    await expect(Promise.resolve(getResponseHandler().rejected(err))).rejects.toBe(err)
    expect(postSpy).not.toHaveBeenCalled()
  })

  it('response interceptor: não-401 passa através como rejection', async () => {
    const err = {
      config: { url: '/anything', headers: {} },
      response: { status: 500, data: {} },
    }
    await expect(Promise.resolve(getResponseHandler().rejected(err))).rejects.toBe(err)
  })

  it('response interceptor: 401 dispara refresh e seta novo accessToken no store', async () => {
    const postSpy = vi
      .spyOn(api, 'post')
      .mockResolvedValue({ data: { accessToken: 'new-token' } } as never)

    vi.spyOn(api, 'request' as never).mockResolvedValue({ data: 'retry-ok' } as never)

    const err = {
      config: { url: '/some/resource', headers: {} as Record<string, string> },
      response: { status: 401, data: {} },
    }
    try {
      await getResponseHandler().rejected(err)
    } catch {
      // re-chamada via api() pode falhar em jsdom; foco é validar efeitos do refresh
    }
    expect(postSpy).toHaveBeenCalledWith('/auth/refresh')
    expect(useAuthStore.getState().accessToken).toBe('new-token')
  })

  it('response interceptor: refresh falhando reseta auth store', async () => {
    useAuthStore.getState().setAuth(
      { id: 'u', email: 'a', name: 'n', role: 'ADMIN', clientId: null, avatarUrl: null },
      'tok',
    )
    vi.spyOn(api, 'post').mockRejectedValue(new Error('boom'))
    const err = {
      config: { url: '/some', headers: {} as Record<string, string> },
      response: { status: 401, data: {} },
    }
    await expect(Promise.resolve(getResponseHandler().rejected(err))).rejects.toThrow('boom')
    expect(useAuthStore.getState().isAuthenticated).toBe(false)
    expect(useAuthStore.getState().accessToken).toBeNull()
  })
})
