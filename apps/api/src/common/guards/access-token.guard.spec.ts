import { ExecutionContext } from '@nestjs/common'
import { Reflector } from '@nestjs/core'
import { AccessTokenGuard } from './access-token.guard'
import { IS_PUBLIC_KEY } from '../decorators/public.decorator'

describe('AccessTokenGuard', () => {
  function makeCtx(): ExecutionContext {
    return {
      switchToHttp: () => ({ getRequest: () => ({ headers: {} }), getResponse: () => ({}) }),
      getHandler: () => ({}) as never,
      getClass: () => ({}) as never,
    } as unknown as ExecutionContext
  }

  it('pula autenticação quando rota marcada @Public()', () => {
    const reflector = new Reflector()
    jest.spyOn(reflector, 'getAllAndOverride').mockImplementation((key) => {
      if (key === IS_PUBLIC_KEY) return true
      return undefined
    })
    const guard = new AccessTokenGuard(reflector)
    expect(guard.canActivate(makeCtx())).toBe(true)
  })

  it('delega ao AuthGuard("jwt") quando não é @Public()', () => {
    const reflector = new Reflector()
    jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(false)
    const guard = new AccessTokenGuard(reflector)

    const superSpy = jest
      .spyOn(Object.getPrototypeOf(Object.getPrototypeOf(guard)) as AccessTokenGuard, 'canActivate')
      .mockReturnValue(true)

    const result = guard.canActivate(makeCtx())
    expect(result).toBe(true)
    expect(superSpy).toHaveBeenCalled()
    superSpy.mockRestore()
  })
})
