import { ExecutionContext, ForbiddenException } from '@nestjs/common'
import { Reflector } from '@nestjs/core'
import { RolesGuard } from './roles.guard'
import { ROLES_KEY } from '../decorators/roles.decorator'
import { IS_PUBLIC_KEY } from '../decorators/public.decorator'

function makeContext(user: { role?: 'ADMIN' | 'CLIENT' } | null): ExecutionContext {
  return {
    switchToHttp: () => ({
      getRequest: () => (user === null ? {} : { user }),
    }),
    getHandler: () => ({}) as never,
    getClass: () => ({}) as never,
  } as unknown as ExecutionContext
}

function makeReflector(meta: { public?: boolean; roles?: ('ADMIN' | 'CLIENT')[] }): Reflector {
  const reflector = new Reflector()
  jest.spyOn(reflector, 'getAllAndOverride').mockImplementation((key: unknown) => {
    if (key === IS_PUBLIC_KEY) return meta.public ?? false
    if (key === ROLES_KEY) return meta.roles
    return undefined
  })
  return reflector
}

describe('RolesGuard', () => {
  it('permite se rota marcada @Public()', () => {
    const guard = new RolesGuard(makeReflector({ public: true }))
    expect(guard.canActivate(makeContext({ role: 'CLIENT' }))).toBe(true)
  })

  it('permite se não há @Roles() definidos', () => {
    const guard = new RolesGuard(makeReflector({ roles: undefined }))
    expect(guard.canActivate(makeContext({ role: 'CLIENT' }))).toBe(true)
  })

  it('permite se @Roles() vazio', () => {
    const guard = new RolesGuard(makeReflector({ roles: [] }))
    expect(guard.canActivate(makeContext({ role: 'CLIENT' }))).toBe(true)
  })

  it('permite ADMIN quando requer ADMIN', () => {
    const guard = new RolesGuard(makeReflector({ roles: ['ADMIN'] }))
    expect(guard.canActivate(makeContext({ role: 'ADMIN' }))).toBe(true)
  })

  it('bloqueia CLIENT quando requer ADMIN', () => {
    const guard = new RolesGuard(makeReflector({ roles: ['ADMIN'] }))
    expect(() => guard.canActivate(makeContext({ role: 'CLIENT' }))).toThrow(ForbiddenException)
  })

  it('permite CLIENT quando requer CLIENT', () => {
    const guard = new RolesGuard(makeReflector({ roles: ['CLIENT'] }))
    expect(guard.canActivate(makeContext({ role: 'CLIENT' }))).toBe(true)
  })

  it('bloqueia quando request.user não tem role', () => {
    const guard = new RolesGuard(makeReflector({ roles: ['ADMIN'] }))
    expect(() => guard.canActivate(makeContext({}))).toThrow(ForbiddenException)
  })

  it('mensagem da exceção informa roles aceitos', () => {
    const guard = new RolesGuard(makeReflector({ roles: ['ADMIN'] }))
    try {
      guard.canActivate(makeContext({ role: 'CLIENT' }))
    } catch (err) {
      expect((err as Error).message).toContain('ADMIN')
    }
  })
})
