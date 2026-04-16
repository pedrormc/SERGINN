import { Injectable, UnauthorizedException } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { JwtService } from '@nestjs/jwt'
import { InjectRepository } from '@nestjs/typeorm'
import { Repository } from 'typeorm'
import * as bcrypt from 'bcrypt'
import { User } from '../users/user.entity'
import { JwtPayload } from './strategies/jwt.strategy'

export interface LoginResult {
  accessToken: string
  refreshToken: string
  user: {
    id: string
    email: string
    name: string
    role: 'ADMIN' | 'CLIENT'
    clientId: string | null
    avatarUrl: string | null
  }
}

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}

  async validateCredentials(email: string, password: string): Promise<User> {
    const user = await this.users.findOne({ where: { email: email.toLowerCase(), isActive: true } })
    if (!user) throw new UnauthorizedException('Credenciais inválidas')
    const ok = await bcrypt.compare(password, user.passwordHash)
    if (!ok) throw new UnauthorizedException('Credenciais inválidas')
    return user
  }

  async login(email: string, password: string): Promise<LoginResult> {
    const user = await this.validateCredentials(email, password)
    const tokens = await this.issueTokens(user)
    await this.persistRefreshToken(user.id, tokens.refreshToken)
    return {
      ...tokens,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        clientId: user.clientId,
        avatarUrl: user.avatarUrl,
      },
    }
  }

  async refresh(userId: string, refreshToken: string): Promise<{ accessToken: string; refreshToken: string }> {
    const user = await this.users.findOne({ where: { id: userId, isActive: true } })
    if (!user || !user.refreshTokenHash) throw new UnauthorizedException('Refresh inválido')
    const ok = await bcrypt.compare(refreshToken, user.refreshTokenHash)
    if (!ok) throw new UnauthorizedException('Refresh inválido')
    const tokens = await this.issueTokens(user)
    await this.persistRefreshToken(user.id, tokens.refreshToken)
    return tokens
  }

  async logout(userId: string): Promise<void> {
    await this.users.update({ id: userId }, { refreshTokenHash: null })
  }

  async forgotPassword(_email: string): Promise<{ message: string }> {
    // Não vazar se email existe. Em produção: enviar e-mail com token assinado.
    return { message: 'Se o e-mail existir, você receberá instruções.' }
  }

  async resetPassword(token: string, newPassword: string): Promise<{ message: string }> {
    try {
      const payload = await this.jwt.verifyAsync<{ sub: string; kind: 'reset' }>(token, {
        secret: this.config.get<string>('jwt.refreshSecret'),
      })
      if (payload.kind !== 'reset') throw new Error('kind')
      const hash = await bcrypt.hash(newPassword, 12)
      await this.users.update({ id: payload.sub }, { passwordHash: hash, refreshTokenHash: null })
      return { message: 'Senha atualizada com sucesso' }
    } catch {
      throw new UnauthorizedException('Token de redefinição inválido ou expirado')
    }
  }

  verifyRefreshToken(token: string): JwtPayload {
    return this.jwt.verify<JwtPayload>(token, {
      secret: this.config.get<string>('jwt.refreshSecret'),
    })
  }

  private async issueTokens(user: User): Promise<{ accessToken: string; refreshToken: string }> {
    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      clientId: user.clientId,
    }
    const [accessToken, refreshToken] = await Promise.all([
      this.jwt.signAsync(payload, {
        secret: this.config.get<string>('jwt.accessSecret'),
        expiresIn: this.config.get<string>('jwt.accessExpiresIn'),
      }),
      this.jwt.signAsync(payload, {
        secret: this.config.get<string>('jwt.refreshSecret'),
        expiresIn: this.config.get<string>('jwt.refreshExpiresIn'),
      }),
    ])
    return { accessToken, refreshToken }
  }

  private async persistRefreshToken(userId: string, refreshToken: string): Promise<void> {
    const hash = await bcrypt.hash(refreshToken, 12)
    await this.users.update({ id: userId }, { refreshTokenHash: hash })
  }
}
