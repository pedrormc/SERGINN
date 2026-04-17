import { INestApplication } from '@nestjs/common'
import { DataSource } from 'typeorm'
import request from 'supertest'
import { createTestApp, cleanDatabase } from './setup-e2e'
import { createAndLoginAdmin, createAndLoginClient } from './auth-helper'
import {
  createBankAccount,
  createBankStatementEntity,
  createClientEntity,
  createTransactionEntity,
} from './factories'

describe('ReconciliationController (e2e)', () => {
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

  it('CLIENT recebe 403 (controller é ADMIN-only)', async () => {
    const c1 = await createClientEntity(dataSource)
    const session = await createAndLoginClient(app, dataSource, c1.id)
    const res = await request(app.getHttpServer())
      .get(`/api/v1/reconciliation/${c1.id}/unmatched`)
      .set('Authorization', `Bearer ${session.accessToken}`)
    expect(res.status).toBe(403)
  })

  it('GET /:clientId/unmatched retorna { bank, system }', async () => {
    const admin = await createAndLoginAdmin(app, dataSource)
    const c1 = await createClientEntity(dataSource)
    const ba = await createBankAccount(dataSource, c1.id)
    await createBankStatementEntity(dataSource, c1.id, ba.id, { isMatched: false })
    await createTransactionEntity(dataSource, c1.id, { status: 'PAGO', paidAt: '2026-04-10' })

    const res = await request(app.getHttpServer())
      .get(`/api/v1/reconciliation/${c1.id}/unmatched`)
      .set('Authorization', `Bearer ${admin.accessToken}`)
    expect(res.status).toBe(200)
    expect(Array.isArray(res.body.bank)).toBe(true)
    expect(Array.isArray(res.body.system)).toBe(true)
    expect(res.body.bank.length).toBe(1)
  })

  it('POST /match cria match e seta isMatched=true', async () => {
    const admin = await createAndLoginAdmin(app, dataSource)
    const c1 = await createClientEntity(dataSource)
    const ba = await createBankAccount(dataSource, c1.id)
    const stmt = await createBankStatementEntity(dataSource, c1.id, ba.id, { isMatched: false })
    const tx = await createTransactionEntity(dataSource, c1.id, { status: 'PAGO', paidAt: '2026-04-10' })

    const res = await request(app.getHttpServer())
      .post('/api/v1/reconciliation/match')
      .set('Authorization', `Bearer ${admin.accessToken}`)
      .send({ statementId: stmt.id, transactionId: tx.id })
    expect(res.status).toBe(201)
    expect(res.body.id).toBeTruthy()

    const unmatched = await request(app.getHttpServer())
      .get(`/api/v1/reconciliation/${c1.id}/unmatched`)
      .set('Authorization', `Bearer ${admin.accessToken}`)
    expect(unmatched.body.bank.length).toBe(0)
  })

  it('POST /match com statement de outro cliente retorna 400', async () => {
    const admin = await createAndLoginAdmin(app, dataSource)
    const c1 = await createClientEntity(dataSource)
    const c2 = await createClientEntity(dataSource)
    const ba = await createBankAccount(dataSource, c1.id)
    const stmt = await createBankStatementEntity(dataSource, c1.id, ba.id)
    const tx = await createTransactionEntity(dataSource, c2.id, { status: 'PAGO', paidAt: '2026-04-10' })

    const res = await request(app.getHttpServer())
      .post('/api/v1/reconciliation/match')
      .set('Authorization', `Bearer ${admin.accessToken}`)
      .send({ statementId: stmt.id, transactionId: tx.id })
    expect(res.status).toBe(400)
  })

  it('POST /match com statement já conciliado retorna 400', async () => {
    const admin = await createAndLoginAdmin(app, dataSource)
    const c1 = await createClientEntity(dataSource)
    const ba = await createBankAccount(dataSource, c1.id)
    const stmt = await createBankStatementEntity(dataSource, c1.id, ba.id, { isMatched: true })
    const tx = await createTransactionEntity(dataSource, c1.id, { status: 'PAGO', paidAt: '2026-04-10' })

    const res = await request(app.getHttpServer())
      .post('/api/v1/reconciliation/match')
      .set('Authorization', `Bearer ${admin.accessToken}`)
      .send({ statementId: stmt.id, transactionId: tx.id })
    expect(res.status).toBe(400)
  })

  it('DELETE /match/:id reverte isMatched=false', async () => {
    const admin = await createAndLoginAdmin(app, dataSource)
    const c1 = await createClientEntity(dataSource)
    const ba = await createBankAccount(dataSource, c1.id)
    const stmt = await createBankStatementEntity(dataSource, c1.id, ba.id, { isMatched: false })
    const tx = await createTransactionEntity(dataSource, c1.id, { status: 'PAGO', paidAt: '2026-04-10' })

    const matchRes = await request(app.getHttpServer())
      .post('/api/v1/reconciliation/match')
      .set('Authorization', `Bearer ${admin.accessToken}`)
      .send({ statementId: stmt.id, transactionId: tx.id })
    const matchId = matchRes.body.id

    const delRes = await request(app.getHttpServer())
      .delete(`/api/v1/reconciliation/match/${matchId}`)
      .set('Authorization', `Bearer ${admin.accessToken}`)
    expect(delRes.status).toBe(204)

    const unmatched = await request(app.getHttpServer())
      .get(`/api/v1/reconciliation/${c1.id}/unmatched`)
      .set('Authorization', `Bearer ${admin.accessToken}`)
    expect(unmatched.body.bank.length).toBe(1)
  })
})
