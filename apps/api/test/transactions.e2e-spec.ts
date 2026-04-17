import { INestApplication } from '@nestjs/common'
import { DataSource } from 'typeorm'
import request from 'supertest'
import { createTestApp, cleanDatabase } from './setup-e2e'
import { createAndLoginAdmin, createAndLoginClient } from './auth-helper'
import { createClientEntity, createTransactionEntity } from './factories'

describe('TransactionsController (e2e)', () => {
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

  it('GET /transactions com filtros type/status/clientId/page/limit', async () => {
    const admin = await createAndLoginAdmin(app, dataSource)
    const c1 = await createClientEntity(dataSource)
    await createTransactionEntity(dataSource, c1.id, { type: 'PAYABLE', status: 'PENDENTE' })
    await createTransactionEntity(dataSource, c1.id, { type: 'RECEIVABLE', status: 'PAGO', paidAt: '2026-04-10' })
    await createTransactionEntity(dataSource, c1.id, { type: 'PAYABLE', status: 'APROVADO' })

    const res = await request(app.getHttpServer())
      .get(`/api/v1/transactions?type=PAYABLE&page=1&limit=10&clientId=${c1.id}`)
      .set('Authorization', `Bearer ${admin.accessToken}`)
    expect(res.status).toBe(200)
    expect(res.body.total).toBe(2)
    expect(res.body.items.every((t: { type: string }) => t.type === 'PAYABLE')).toBe(true)
  })

  it('CLIENT força próprio clientId mesmo passando outro', async () => {
    const c1 = await createClientEntity(dataSource)
    const c2 = await createClientEntity(dataSource)
    await createTransactionEntity(dataSource, c1.id)
    await createTransactionEntity(dataSource, c2.id)
    const session = await createAndLoginClient(app, dataSource, c1.id)

    const res = await request(app.getHttpServer())
      .get(`/api/v1/transactions?clientId=${c2.id}`)
      .set('Authorization', `Bearer ${session.accessToken}`)
    expect(res.status).toBe(200)
    expect(res.body.total).toBe(1)
    expect(res.body.items[0].clientId).toBe(c1.id)
  })

  it('POST /transactions cria lançamento', async () => {
    const admin = await createAndLoginAdmin(app, dataSource)
    const c1 = await createClientEntity(dataSource)
    const res = await request(app.getHttpServer())
      .post('/api/v1/transactions')
      .set('Authorization', `Bearer ${admin.accessToken}`)
      .send({
        type: 'PAYABLE',
        description: 'Aluguel',
        amount: 2500,
        dueDate: '2026-05-01',
        clientId: c1.id,
      })
    expect(res.status).toBe(201)
    expect(res.body.description).toBe('Aluguel')
  })

  it('PATCH /transactions/:id/approve ADMIN vira APROVADO', async () => {
    const admin = await createAndLoginAdmin(app, dataSource)
    const c1 = await createClientEntity(dataSource)
    const tx = await createTransactionEntity(dataSource, c1.id, { status: 'PENDENTE' })
    const res = await request(app.getHttpServer())
      .patch(`/api/v1/transactions/${tx.id}/approve`)
      .set('Authorization', `Bearer ${admin.accessToken}`)
    expect(res.status).toBe(200)
    expect(res.body.status).toBe('APROVADO')
    expect(res.body.approvedById).toBe(admin.entity.id)
    expect(res.body.approvedAt).toBeTruthy()
  })

  it('PATCH /transactions/:id/approve CLIENT de outro cliente retorna 403', async () => {
    const c1 = await createClientEntity(dataSource)
    const c2 = await createClientEntity(dataSource)
    const tx = await createTransactionEntity(dataSource, c2.id)
    const session = await createAndLoginClient(app, dataSource, c1.id)
    const res = await request(app.getHttpServer())
      .patch(`/api/v1/transactions/${tx.id}/approve`)
      .set('Authorization', `Bearer ${session.accessToken}`)
    expect(res.status).toBe(403)
  })

  it('PATCH /transactions/:id/reject vira CANCELADO', async () => {
    const admin = await createAndLoginAdmin(app, dataSource)
    const c1 = await createClientEntity(dataSource)
    const tx = await createTransactionEntity(dataSource, c1.id, { status: 'PENDENTE' })
    const res = await request(app.getHttpServer())
      .patch(`/api/v1/transactions/${tx.id}/reject`)
      .set('Authorization', `Bearer ${admin.accessToken}`)
    expect(res.status).toBe(200)
    expect(res.body.status).toBe('CANCELADO')
  })

  it('PATCH /transactions/:id/pay ADMIN vira PAGO com paidAt', async () => {
    const admin = await createAndLoginAdmin(app, dataSource)
    const c1 = await createClientEntity(dataSource)
    const tx = await createTransactionEntity(dataSource, c1.id, { status: 'APROVADO' })
    const res = await request(app.getHttpServer())
      .patch(`/api/v1/transactions/${tx.id}/pay`)
      .set('Authorization', `Bearer ${admin.accessToken}`)
    expect(res.status).toBe(200)
    expect(res.body.status).toBe('PAGO')
    expect(res.body.paidAt).toMatch(/^\d{4}-\d{2}-\d{2}/)
  })

  it('PATCH /transactions/:id/pay CLIENT retorna 403', async () => {
    const c1 = await createClientEntity(dataSource)
    const tx = await createTransactionEntity(dataSource, c1.id, { status: 'APROVADO' })
    const session = await createAndLoginClient(app, dataSource, c1.id)
    const res = await request(app.getHttpServer())
      .patch(`/api/v1/transactions/${tx.id}/pay`)
      .set('Authorization', `Bearer ${session.accessToken}`)
    expect(res.status).toBe(403)
  })

  it('POST /transactions/bulk-approve retorna approved + skipped arrays', async () => {
    const admin = await createAndLoginAdmin(app, dataSource)
    const c1 = await createClientEntity(dataSource)
    const t1 = await createTransactionEntity(dataSource, c1.id, { status: 'PENDENTE' })
    const t2 = await createTransactionEntity(dataSource, c1.id, { status: 'PENDENTE' })
    const t3 = await createTransactionEntity(dataSource, c1.id, { status: 'PAGO' })
    const res = await request(app.getHttpServer())
      .post('/api/v1/transactions/bulk-approve')
      .set('Authorization', `Bearer ${admin.accessToken}`)
      .send({ ids: [t1.id, t2.id, t3.id] })
    expect(res.status).toBe(200)
    expect(res.body.approved).toHaveLength(2)
    expect(res.body.skipped).toContain(t3.id)
  })

  it('GET /transactions/summary retorna shape byStatus + totals', async () => {
    const admin = await createAndLoginAdmin(app, dataSource)
    const c1 = await createClientEntity(dataSource)
    await createTransactionEntity(dataSource, c1.id, { type: 'PAYABLE', amount: 100, status: 'PENDENTE' })
    await createTransactionEntity(dataSource, c1.id, { type: 'RECEIVABLE', amount: 500, status: 'PAGO', paidAt: '2026-04-10' })
    const res = await request(app.getHttpServer())
      .get(`/api/v1/transactions/summary?clientId=${c1.id}`)
      .set('Authorization', `Bearer ${admin.accessToken}`)
    expect(res.status).toBe(200)
    expect(res.body.byStatus).toHaveProperty('PENDENTE')
    expect(res.body.byStatus.PENDENTE.count).toBe(1)
    expect(Number(res.body.byStatus.PENDENTE.amount)).toBe(100)
    expect(Number(res.body.totals.payable)).toBe(100)
    expect(Number(res.body.totals.receivable)).toBe(500)
  })
})
