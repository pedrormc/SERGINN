import { UnauthorizedException } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { JwtService } from '@nestjs/jwt'
import { Test } from '@nestjs/testing'
import { getRepositoryToken } from '@nestjs/typeorm'
import { AuthService } from './auth.service'
import { User } from '../users/user.entity'

jest.mock('bcrypt', () => ({
  compare: jest.fn(),
  hash: jest.fn(),
}))
import * as bcrypt from 'bcrypt'

interface MockUserRepo {
  findOne: jest.Mock
  update: jest.Mock
}

function buildUser(overrides: Partial<User> = {}): User {
  return {
    id: overrides.id ?? 'u-1',
    email: overrides.email ?? 'admin@finexbpo.com.br',
    passwordHash: overrides.passwordHash ?? 'hash',
    refreshTokenHash: overrides.refreshTokenHash ?? null,
    role: overrides.role ?? 'ADMIN',
    name: overrides.name ?? 'Admin',
    avatarUrl: overrides.avatarUrl ?? null,
    isActive: overrides.isActive ?? true,
    clientId: overrides.clientId ?? null,
    client: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  } as User
}

describe('AuthService', () => {
  let service: AuthService
  let users: MockUserRepo
  let jwt: { signAsync: jest.Mock; verifyAsync: jest.Mock; verify: jest.Mock }
  let config: { get: jest.Mock }

  const bcryptCompare = bcrypt.compare as unknown as jest.Mock
  const bcryptHash = bcrypt.hash as unknown as jest.Mock

  beforeEach(async () => {
    bcryptCompare.mockReset()
    bcryptHash.mockReset().mockResolvedValue('HASHED_DEFAULT')

    users = {
      findOne: jest.fn(),
      update: jest.fn().mockResolvedValue(undefined),
    }
    jwt = {
      signAsync: jest
        .fn()
        .mockImplementation(async (_payload, options) => `token-${String(options.secret).slice(0, 6)}`),
      verifyAsync: jest.fn(),
      verify: jest.fn(),
    }
    config = {
      get: jest.fn((key: string) => {
        if (key === 'jwt.accessSecret') return 'ACCESS_SECRET_MOCK'
        if (key === 'jwt.refreshSecret') return 'REFRESH_SECRET_MOCK'
        if (key === 'jwt.accessExpiresIn') return '15m'
        if (key === 'jwt.refreshExpiresIn') return '7d'
        return undefined
      }),
    }

    const module = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: getRepositoryToken(User), useValue: users },
        { provide: JwtService, useValue: jwt },
        { provide: ConfigService, useValue: config },
      ],
    }).compile()

    service = module.get(AuthService)
  })

  describe('validateCredentials', () => {
    it('lowercaseia email e retorna usuário válido', async () => {
      const user = buildUser({ email: 'admin@finexbpo.com.br' })
      users.findOne.mockResolvedValue(user)
      bcryptCompare.mockResolvedValue(true)
      const result = await service.validateCredentials('ADMIN@FinexBPO.com.BR', 'senha')
      expect(users.findOne).toHaveBeenCalledWith({
        where: { email: 'admin@finexbpo.com.br', isActive: true },
      })
      expect(result).toEqual(user)
    })

    it('Unauthorized quando usuário não existe', async () => {
      users.findOne.mockResolvedValue(null)
      await expect(service.validateCredentials('x@x.com', 's')).rejects.toThrow(UnauthorizedException)
    })

    it('Unauthorized quando senha não bate', async () => {
      users.findOne.mockResolvedValue(buildUser())
      bcryptCompare.mockResolvedValue(false)
      await expect(service.validateCredentials('x@x.com', 's')).rejects.toThrow(UnauthorizedException)
    })
  })

  describe('login', () => {
    it('emite tokens, persiste refresh hash e retorna user público', async () => {
      const user = buildUser({ id: 'u-1', role: 'ADMIN', clientId: null })
      users.findOne.mockResolvedValue(user)
      bcryptCompare.mockResolvedValue(true)
      bcryptHash.mockResolvedValue('HASHED_REFRESH')

      const result = await service.login('admin@finex.com', 'senha')
      expect(result.accessToken).toMatch(/^token-/)
      expect(result.refreshToken).toMatch(/^token-/)
      expect(result.user).toEqual({
        id: 'u-1',
        email: user.email,
        name: user.name,
        role: 'ADMIN',
        clientId: null,
        avatarUrl: null,
      })
      expect(users.update).toHaveBeenCalledWith(
        { id: 'u-1' },
        { refreshTokenHash: 'HASHED_REFRESH' },
      )
    })
  })

  describe('refresh', () => {
    it('Unauthorized quando usuário não tem refreshTokenHash', async () => {
      users.findOne.mockResolvedValue(buildUser({ refreshTokenHash: null }))
      await expect(service.refresh('u-1', 'some')).rejects.toThrow(UnauthorizedException)
    })

    it('Unauthorized quando hash não bate', async () => {
      users.findOne.mockResolvedValue(buildUser({ refreshTokenHash: 'hashed' }))
      bcryptCompare.mockResolvedValue(false)
      await expect(service.refresh('u-1', 'bad')).rejects.toThrow(UnauthorizedException)
    })

    it('emite novos tokens e atualiza refreshTokenHash', async () => {
      users.findOne.mockResolvedValue(buildUser({ id: 'u-1', refreshTokenHash: 'hashed' }))
      bcryptCompare.mockResolvedValue(true)
      bcryptHash.mockResolvedValue('NEW_HASH')
      const tokens = await service.refresh('u-1', 'good')
      expect(tokens.accessToken).toMatch(/^token-/)
      expect(users.update).toHaveBeenCalledWith(
        { id: 'u-1' },
        { refreshTokenHash: 'NEW_HASH' },
      )
    })
  })

  describe('logout', () => {
    it('zera refreshTokenHash', async () => {
      await service.logout('u-1')
      expect(users.update).toHaveBeenCalledWith({ id: 'u-1' }, { refreshTokenHash: null })
    })
  })

  describe('forgotPassword', () => {
    it('retorna mensagem neutra sem vazar info', async () => {
      const result = await service.forgotPassword('any@any.com')
      expect(result.message).toContain('instruções')
    })
  })

  describe('resetPassword', () => {
    it('Unauthorized quando token inválido', async () => {
      jwt.verifyAsync.mockRejectedValue(new Error('bad'))
      await expect(service.resetPassword('tok', 'newpass12')).rejects.toThrow(UnauthorizedException)
    })

    it('Unauthorized quando payload.kind não é reset', async () => {
      jwt.verifyAsync.mockResolvedValue({ sub: 'u-1', kind: 'refresh' })
      await expect(service.resetPassword('tok', 'newpass12')).rejects.toThrow(UnauthorizedException)
    })

    it('atualiza senha e zera refreshTokenHash quando token válido', async () => {
      jwt.verifyAsync.mockResolvedValue({ sub: 'u-1', kind: 'reset' })
      bcryptHash.mockResolvedValue('NEW_PASSWORD_HASH')
      const result = await service.resetPassword('tok', 'newpass12')
      expect(result.message).toContain('sucesso')
      expect(users.update).toHaveBeenCalledWith(
        { id: 'u-1' },
        { passwordHash: 'NEW_PASSWORD_HASH', refreshTokenHash: null },
      )
    })
  })
})
