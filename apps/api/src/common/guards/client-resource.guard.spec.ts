import { ExecutionContext, ForbiddenException } from '@nestjs/common'
import { ClientResourceGuard } from './client-resource.guard'

interface CtxInput {
  user?: { role?: 'ADMIN' | 'CLIENT'; clientId?: string | null }
  params?: Record<string, string>
  body?: Record<string, unknown>
  query?: Record<string, unknown>
}

function makeContext(req: CtxInput): ExecutionContext {
  return {
    switchToHttp: () => ({
      getRequest: () => ({
        user: req.user,
        params: req.params,
        body: req.body,
        query: req.query,
      }),
    }),
  } as unknown as ExecutionContext
}

describe('ClientResourceGuard', () => {
  const guard = new ClientResourceGuard()

  it('lança Forbidden se request.user ausente', () => {
    expect(() => guard.canActivate(makeContext({}))).toThrow(ForbiddenException)
  })

  it('ADMIN sempre passa', () => {
    expect(
      guard.canActivate(
        makeContext({
          user: { role: 'ADMIN', clientId: null },
          params: { clientId: 'outro' },
        }),
      ),
    ).toBe(true)
  })

  it('CLIENT sem clientId solicitado no request passa', () => {
    expect(
      guard.canActivate(
        makeContext({
          user: { role: 'CLIENT', clientId: 'c-1' },
        }),
      ),
    ).toBe(true)
  })

  it('CLIENT acessando o próprio clientId via params passa', () => {
    expect(
      guard.canActivate(
        makeContext({
          user: { role: 'CLIENT', clientId: 'c-1' },
          params: { clientId: 'c-1' },
        }),
      ),
    ).toBe(true)
  })

  it('CLIENT tentando clientId diferente bloqueia', () => {
    expect(() =>
      guard.canActivate(
        makeContext({
          user: { role: 'CLIENT', clientId: 'c-1' },
          params: { clientId: 'c-2' },
        }),
      ),
    ).toThrow(ForbiddenException)
  })

  it('CLIENT body.clientId diferente bloqueia', () => {
    expect(() =>
      guard.canActivate(
        makeContext({
          user: { role: 'CLIENT', clientId: 'c-1' },
          body: { clientId: 'c-outro' },
        }),
      ),
    ).toThrow(ForbiddenException)
  })

  it('CLIENT query.clientId diferente bloqueia', () => {
    expect(() =>
      guard.canActivate(
        makeContext({
          user: { role: 'CLIENT', clientId: 'c-1' },
          query: { clientId: 'c-outro' },
        }),
      ),
    ).toThrow(ForbiddenException)
  })
})
