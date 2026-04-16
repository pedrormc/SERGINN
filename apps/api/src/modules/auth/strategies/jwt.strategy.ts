import { Injectable, UnauthorizedException } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { PassportStrategy } from '@nestjs/passport'
import { ExtractJwt, Strategy } from 'passport-jwt'
import { InjectRepository } from '@nestjs/typeorm'
import { Repository } from 'typeorm'
import { User } from '../../users/user.entity'

export interface JwtPayload {
  sub: string
  email: string
  role: 'ADMIN' | 'CLIENT'
  clientId: string | null
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(
    config: ConfigService,
    @InjectRepository(User) private readonly users: Repository<User>,
  ) {
    const secret = config.get<string>('jwt.accessSecret')
    if (!secret) throw new Error('JWT_ACCESS_SECRET missing')
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: secret,
    })
  }

  async validate(payload: JwtPayload) {
    const user = await this.users.findOne({ where: { id: payload.sub, isActive: true } })
    if (!user) throw new UnauthorizedException('Usuário inválido ou inativo')
    return {
      id: user.id,
      email: user.email,
      role: user.role,
      clientId: user.clientId,
    }
  }
}
