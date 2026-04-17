import { INestApplication } from '@nestjs/common'
import { DataSource } from 'typeorm'
import request from 'supertest'
import { createTestApp, cleanDatabase } from './setup-e2e'
import { createAndLoginAdmin, createAndLoginClient } from './auth-helper'
import { createClientEntity, createTransactionEntity } from './factories'

describe('ClientsController (e2e)', () => {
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

  it('GET /clients sem token retorna 401', async () => {
    const res = await request(app.getHttpServer()).get('/api/v1/clients')
    expect(res.status).toBe(401)
  })

  it('ADMIN vê todos clientes', async () => {
    const admin = await createAndLoginAdmin(app, dataSource)
    await createClientEntity(dataSource)
    await createClientEntity(dataSource)
    const res = await request(app.getHttpServer())
      .get('/api/v1/clients')
      .set('Authorization', `Bearer ${admin.accessToken}`)
    expect(res.status).toBe(200)
    expect(res.body.total).toBe(2)
  })

  it('CLIENT GET /clients retorna apenas o próprio', async () => {
    const c1 = await createClientEntity(dataSource)
    await createClientEntity(dataSource)
    const session = await createAndLoginClient(app, dataSource, c1.id)
    const res = await request(app.getHttpServer())
      .get('/api/v1/clients')
      .set('Authorization', `Bearer ${session.accessToken}`)
    expect(res.status).toBe(200)
    expect(res.body.total).toBe(1)
    expect(res.body.items[0].id).toBe(c1.id)
  })

  it('CLIENT GET /clients/:outroId retorna 403', async () => {
    const c1 = await createClientEntity(dataSource)
    const c2 = await createClientEntity(dataSource)
    const session = await createAndLoginClient(app, dataSource, c1.id)
    const res = await request(app.getHttpServer())
      .get(`/api/v1/clients/${c2.id}`)
      .set('Authorization', `Bearer ${session.accessToken}`)
    expect(res.status).toBe(403)
  })

  it('CLIENT GET /clients/:proprioId retorna 200', async () => {
    const c1 = await createClientEntity(dataSource)
    const session = await createAndLoginClient(app, dataSource, c1.id)
    const res = await request(app.getHttpServer())
      .get(`/api/v1/clients/${c1.id}`)
      .set('Authorization', `Bearer ${session.accessToken}`)
    expect(res.status).toBe(200)
    expect(res.body.id).toBe(c1.id)
  })

  it('CLIENT POST /clients retorna 403', async () => {
    const c1 = await createClientEntity(dataSource)
    const session = await createAndLoginClient(app, dataSource, c1.id)
    const res = await request(app.getHttpServer())
      .post('/api/v1/clients')
      .set('Authorization', `Bearer ${session.accessToken}`)
      .send({
        companyName: 'Nova',
        cnpj: '12345678901234',
        segment: 'Tech',
        plan: 'BASICO',
        mrr: 1000,
      })
    expect(res.status).toBe(403)
  })

  it('ADMIN cria, atualiza e soft-deleta cliente (isActive=false)', async () => {
    const admin = await createAndLoginAdmin(app, dataSource)
    const createRes = await request(app.getHttpServer())
      .post('/api/v1/clients')
      .set('Authorization', `Bearer ${admin.accessToken}`)
      .send({
        companyName: 'Acme',
        cnpj: '11222333000144',
        segment: 'Retail',
        plan: 'COMPLETO',
        mrr: 5000,
      })
    expect(createRes.status).toBe(201)
    const clientId = createRes.body.id

    const patchRes = await request(app.getHttpServer())
      .patch(`/api/v1/clients/${clientId}`)
      .set('Authorization', `Bearer ${admin.accessToken}`)
      .send({ companyName: 'Acme 2' })
    expect(patchRes.status).toBe(200)
    expect(patchRes.body.companyName).toBe('Acme 2')

    const delRes = await request(app.getHttpServer())
      .delete(`/api/v1/clients/${clientId}`)
      .set('Authorization', `Bearer ${admin.accessToken}`)
    expect(delRes.status).toBe(204)

    const getAfter = await request(app.getHttpServer())
      .get(`/api/v1/clients/${clientId}`)
      .set('Authorization', `Bearer ${admin.accessToken}`)
    expect(getAfter.body.isActive).toBe(false)
  })

  it('GET /clients/:id/summary retorna shape esperado', async () => {
    const admin = await createAndLoginAdmin(app, dataSource)
    const c1 = await createClientEntity(dataSource)
    await createTransactionEntity(dataSource, c1.id, {
      type: 'RECEIVABLE',
      amount: 1000,
      status: 'PAGO',
      paidAt: '2026-04-10',
    })
    await createTransactionEntity(dataSource, c1.id, {
      type: 'PAYABLE',
      amount: 300,
      status: 'ATRASO',
    })
    const res = await request(app.getHttpServer())
      .get(`/api/v1/clients/${c1.id}/summary`)
      .set('Authorization', `Bearer ${admin.accessToken}`)
    expect(res.status).toBe(200)
    expect(res.body).toHaveProperty('totalPayable')
    expect(res.body).toHaveProperty('totalReceivable')
    expect(res.body).toHaveProperty('overduePayable')
    expect(res.body).toHaveProperty('overdueReceivable')
    expect(res.body).toHaveProperty('balance')
    expect(Number(res.body.overduePayable)).toBe(300)
  })
})
