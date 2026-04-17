import { INestApplication } from '@nestjs/common'
import { DataSource } from 'typeorm'
import request from 'supertest'
import { createTestApp, cleanDatabase } from './setup-e2e'
import { createAndLoginAdmin, createAndLoginClient } from './auth-helper'
import { createClientEntity } from './factories'

describe('UsersController (e2e)', () => {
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

  it('GET /users sem token retorna 401', async () => {
    const res = await request(app.getHttpServer()).get('/api/v1/users')
    expect(res.status).toBe(401)
  })

  it('GET /users como CLIENT retorna 403', async () => {
    const client = await createClientEntity(dataSource)
    const session = await createAndLoginClient(app, dataSource, client.id)
    const res = await request(app.getHttpServer())
      .get('/api/v1/users')
      .set('Authorization', `Bearer ${session.accessToken}`)
    expect(res.status).toBe(403)
  })

  it('ADMIN cria, lista, busca, atualiza e soft-deleta usuário', async () => {
    const admin = await createAndLoginAdmin(app, dataSource)

    const createRes = await request(app.getHttpServer())
      .post('/api/v1/users')
      .set('Authorization', `Bearer ${admin.accessToken}`)
      .send({
        email: 'novo@finex.com',
        password: 'Senha@123',
        name: 'Novo User',
        role: 'ADMIN',
      })
    expect(createRes.status).toBe(201)
    expect(createRes.body.email).toBe('novo@finex.com')
    const createdId = createRes.body.id as string

    const listRes = await request(app.getHttpServer())
      .get('/api/v1/users')
      .set('Authorization', `Bearer ${admin.accessToken}`)
    expect(listRes.status).toBe(200)
    expect(listRes.body.total).toBeGreaterThanOrEqual(2)

    const getRes = await request(app.getHttpServer())
      .get(`/api/v1/users/${createdId}`)
      .set('Authorization', `Bearer ${admin.accessToken}`)
    expect(getRes.status).toBe(200)
    expect(getRes.body.id).toBe(createdId)

    const patchRes = await request(app.getHttpServer())
      .patch(`/api/v1/users/${createdId}`)
      .set('Authorization', `Bearer ${admin.accessToken}`)
      .send({ name: 'Atualizado' })
    expect(patchRes.status).toBe(200)
    expect(patchRes.body.name).toBe('Atualizado')

    const delRes = await request(app.getHttpServer())
      .delete(`/api/v1/users/${createdId}`)
      .set('Authorization', `Bearer ${admin.accessToken}`)
    expect(delRes.status).toBe(204)

    const getAfter = await request(app.getHttpServer())
      .get(`/api/v1/users/${createdId}`)
      .set('Authorization', `Bearer ${admin.accessToken}`)
    expect(getAfter.status).toBe(200)
    expect(getAfter.body.isActive).toBe(false)
  })

  it('email duplicado retorna 409', async () => {
    const admin = await createAndLoginAdmin(app, dataSource)
    await request(app.getHttpServer())
      .post('/api/v1/users')
      .set('Authorization', `Bearer ${admin.accessToken}`)
      .send({ email: 'dup@finex.com', password: 'Senha@123', name: 'A', role: 'ADMIN' })
    const res = await request(app.getHttpServer())
      .post('/api/v1/users')
      .set('Authorization', `Bearer ${admin.accessToken}`)
      .send({ email: 'dup@finex.com', password: 'Senha@123', name: 'B', role: 'ADMIN' })
    expect(res.status).toBe(409)
  })

  it('soft-deleted user não consegue login', async () => {
    const admin = await createAndLoginAdmin(app, dataSource)
    const createRes = await request(app.getHttpServer())
      .post('/api/v1/users')
      .set('Authorization', `Bearer ${admin.accessToken}`)
      .send({
        email: 'dead@finex.com',
        password: 'Senha@123',
        name: 'Morto',
        role: 'ADMIN',
      })
    await request(app.getHttpServer())
      .delete(`/api/v1/users/${createRes.body.id}`)
      .set('Authorization', `Bearer ${admin.accessToken}`)

    const loginRes = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: 'dead@finex.com', password: 'Senha@123' })
    expect(loginRes.status).toBe(401)
  })

  it('CLIENT precisa de clientId no create', async () => {
    const admin = await createAndLoginAdmin(app, dataSource)
    const res = await request(app.getHttpServer())
      .post('/api/v1/users')
      .set('Authorization', `Bearer ${admin.accessToken}`)
      .send({ email: 'semcli@finex.com', password: 'Senha@123', name: 'X', role: 'CLIENT' })
    expect(res.status).toBe(400)
  })
})
