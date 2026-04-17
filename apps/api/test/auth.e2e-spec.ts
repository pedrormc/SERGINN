import { INestApplication } from '@nestjs/common'
import { DataSource } from 'typeorm'
import request from 'supertest'
import { createTestApp, cleanDatabase } from './setup-e2e'
import { createUserEntity } from './factories'

describe('AuthController (e2e)', () => {
  let app: INestApplication
  let dataSource: DataSource

  beforeAll(async () => {
    const setup = await createTestApp()
    app = setup.app
    dataSource = setup.dataSource
  })

  afterAll(async () => {
    await app.close()
  })

  beforeEach(async () => {
    await cleanDatabase(dataSource)
  })

  const ADMIN_EMAIL = 'admin@finex.com'
  const ADMIN_PASS = 'Admin@123'

  async function createAdmin() {
    return createUserEntity(dataSource, {
      email: ADMIN_EMAIL,
      password: ADMIN_PASS,
      role: 'ADMIN',
      name: 'Admin E2E',
    })
  }

  it('POST /auth/login retorna accessToken + user e cookie refresh httpOnly', async () => {
    const user = await createAdmin()
    const res = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: ADMIN_EMAIL, password: ADMIN_PASS })
    expect(res.status).toBe(200)
    expect(res.body.accessToken).toBeTruthy()
    expect(res.body.user).toMatchObject({
      id: user.id,
      email: ADMIN_EMAIL,
      name: user.name,
      role: 'ADMIN',
      clientId: null,
    })
    const rawSet = res.headers['set-cookie']
    const cookies = Array.isArray(rawSet) ? rawSet : rawSet ? [rawSet] : []
    const refresh = cookies.find((c: string) => c.startsWith('finex_refresh='))
    expect(refresh).toBeDefined()
    expect(refresh).toMatch(/HttpOnly/i)
  })

  it('POST /auth/login com senha errada retorna 401', async () => {
    await createAdmin()
    const res = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: ADMIN_EMAIL, password: 'errada' })
    expect(res.status).toBe(401)
  })

  it('POST /auth/login com usuário inativo retorna 401', async () => {
    await createUserEntity(dataSource, {
      email: 'inactive@finex.com',
      password: 'Senha@123',
      role: 'ADMIN',
      isActive: false,
    })
    const res = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: 'inactive@finex.com', password: 'Senha@123' })
    expect(res.status).toBe(401)
  })

  it('POST /auth/login sem email retorna 400', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ password: 'x' })
    expect(res.status).toBe(400)
  })

  it('normaliza email para lowercase no login', async () => {
    await createAdmin()
    const res = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: ADMIN_EMAIL.toUpperCase(), password: ADMIN_PASS })
    expect(res.status).toBe(200)
  })

  it('POST /auth/refresh sem cookie retorna 401', async () => {
    const res = await request(app.getHttpServer()).post('/api/v1/auth/refresh')
    expect(res.status).toBe(401)
  })

  it('POST /auth/refresh com cookie válido retorna novo accessToken', async () => {
    await createAdmin()
    const login = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: ADMIN_EMAIL, password: ADMIN_PASS })
    const rawSet = login.headers['set-cookie']
    const cookies = Array.isArray(rawSet) ? rawSet : rawSet ? [rawSet] : []
    const refresh = cookies.find((c: string) => c.startsWith('finex_refresh=')) ?? ''

    const res = await request(app.getHttpServer())
      .post('/api/v1/auth/refresh')
      .set('Cookie', refresh)
    expect(res.status).toBe(200)
    expect(res.body.accessToken).toBeTruthy()
  })

  it('POST /auth/refresh após logout retorna 401', async () => {
    await createAdmin()
    const login = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: ADMIN_EMAIL, password: ADMIN_PASS })
    const rawSet = login.headers['set-cookie']
    const cookies = Array.isArray(rawSet) ? rawSet : rawSet ? [rawSet] : []
    const refresh = cookies.find((c: string) => c.startsWith('finex_refresh=')) ?? ''

    await request(app.getHttpServer())
      .post('/api/v1/auth/logout')
      .set('Authorization', `Bearer ${login.body.accessToken}`)
      .expect(204)

    const res = await request(app.getHttpServer())
      .post('/api/v1/auth/refresh')
      .set('Cookie', refresh)
    expect(res.status).toBe(401)
  })

  it('POST /auth/forgot-password retorna 200 com mensagem neutra', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/v1/auth/forgot-password')
      .send({ email: 'qualquer@existe.com' })
    expect(res.status).toBe(200)
    expect(res.body.message).toContain('instruções')
  })
})
