import { INestApplication } from '@nestjs/common'
import { DataSource } from 'typeorm'
import request from 'supertest'
import { createTestApp, cleanDatabase } from './setup-e2e'
import { createAndLoginAdmin, createAndLoginClient } from './auth-helper'
import { createClientEntity, createTransactionEntity } from './factories'

describe('CashFlowController (e2e)', () => {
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

  it('GET /:clientId retorna { labels, realized, projected }', async () => {
    const admin = await createAndLoginAdmin(app, dataSource)
    const c1 = await createClientEntity(dataSource)
    await createTransactionEntity(dataSource, c1.id, {
      type: 'RECEIVABLE',
      amount: 1000,
      status: 'PAGO',
      paidAt: new Date().toISOString().slice(0, 10),
    })
    const res = await request(app.getHttpServer())
      .get(`/api/v1/cash-flow/${c1.id}`)
      .set('Authorization', `Bearer ${admin.accessToken}`)
    expect(res.status).toBe(200)
    expect(Array.isArray(res.body.labels)).toBe(true)
    expect(res.body.realized).toHaveProperty('inflow')
    expect(res.body.realized).toHaveProperty('outflow')
    expect(res.body.projected).toHaveProperty('inflow')
    expect(res.body.projected).toHaveProperty('outflow')
  })

  it('GET /:clientId/summary retorna KPIs', async () => {
    const admin = await createAndLoginAdmin(app, dataSource)
    const c1 = await createClientEntity(dataSource)
    const res = await request(app.getHttpServer())
      .get(`/api/v1/cash-flow/${c1.id}/summary`)
      .set('Authorization', `Bearer ${admin.accessToken}`)
    expect(res.status).toBe(200)
    expect(res.body).toHaveProperty('currentBalance')
    expect(res.body).toHaveProperty('forecast30d')
    expect(res.body).toHaveProperty('inflow30d')
    expect(res.body).toHaveProperty('outflow30d')
    expect(res.body).toHaveProperty('deltaVsLastMonth')
  })

  it('CLIENT com clientId alheio retorna 403', async () => {
    const c1 = await createClientEntity(dataSource)
    const c2 = await createClientEntity(dataSource)
    const session = await createAndLoginClient(app, dataSource, c1.id)
    const res = await request(app.getHttpServer())
      .get(`/api/v1/cash-flow/${c2.id}/summary`)
      .set('Authorization', `Bearer ${session.accessToken}`)
    expect(res.status).toBe(403)
  })

  it('GET /:clientId/projection retorna 13 semanas', async () => {
    const admin = await createAndLoginAdmin(app, dataSource)
    const c1 = await createClientEntity(dataSource)
    const res = await request(app.getHttpServer())
      .get(`/api/v1/cash-flow/${c1.id}/projection`)
      .set('Authorization', `Bearer ${admin.accessToken}`)
    expect(res.status).toBe(200)
    expect(Array.isArray(res.body.weeks)).toBe(true)
    expect(res.body.weeks.length).toBe(13)
    for (const w of res.body.weeks) {
      expect(w).toHaveProperty('weekStart')
      expect(w).toHaveProperty('inflow')
      expect(w).toHaveProperty('outflow')
      expect(w).toHaveProperty('net')
      expect(w).toHaveProperty('cumulative')
    }
  })
})
