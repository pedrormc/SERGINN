import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common'

@Injectable()
export class ClientResourceGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest()
    const user = req.user as { role?: string; clientId?: string | null } | undefined
    if (!user) throw new ForbiddenException('Não autenticado')
    if (user.role === 'ADMIN') return true

    const requested = req.params?.clientId ?? req.body?.clientId ?? req.query?.clientId
    if (!requested) return true

    if (user.clientId !== requested) {
      throw new ForbiddenException('CLIENT só pode acessar próprios recursos')
    }
    return true
  }
}
