import { INestApplication } from '@nestjs/common'
import request from 'supertest'
import { DataSource } from 'typeorm'
import { User } from '../src/modules/users/user.entity'
import { createUserEntity } from './factories'

export interface LoginSession {
  accessToken: string
  refreshCookie: string
  user: User
}

export async function loginAs(
  app: INestApplication,
  email: string,
  password: string,
): Promise<LoginSession> {
  const res = await request(app.getHttpServer())
    .post('/api/v1/auth/login')
    .send({ email, password })

  if (res.status !== 200) {
    throw new Error(`Login falhou: status=${res.status} body=${JSON.stringify(res.body)}`)
  }
  const cookies = res.headers['set-cookie']
  const cookieList = Array.isArray(cookies) ? cookies : cookies ? [cookies] : []
  const refresh = cookieList.find((c: string) => c.startsWith('finex_refresh=')) ?? ''

  return {
    accessToken: res.body.accessToken,
    refreshCookie: refresh,
    user: res.body.user,
  }
}

export async function createAndLoginAdmin(
  app: INestApplication,
  dataSource: DataSource,
  overrides: Partial<{ email: string; password: string; name: string }> = {},
): Promise<LoginSession & { entity: User }> {
  const email = overrides.email ?? `admin-${Math.random().toString(36).slice(2, 8)}@finex.com`
  const password = overrides.password ?? 'Admin@123'
  const user = await createUserEntity(dataSource, {
    email,
    password,
    role: 'ADMIN',
    name: overrides.name ?? 'Admin Test',
  })
  const session = await loginAs(app, email, password)
  return { ...session, entity: user }
}

export async function createAndLoginClient(
  app: INestApplication,
  dataSource: DataSource,
  clientId: string,
  overrides: Partial<{ email: string; password: string; name: string }> = {},
): Promise<LoginSession & { entity: User }> {
  const email = overrides.email ?? `cli-${Math.random().toString(36).slice(2, 8)}@finex.com`
  const password = overrides.password ?? 'Client@123'
  const user = await createUserEntity(dataSource, {
    email,
    password,
    role: 'CLIENT',
    name: overrides.name ?? 'Cliente Test',
    clientId,
  })
  const session = await loginAs(app, email, password)
  return { ...session, entity: user }
}
