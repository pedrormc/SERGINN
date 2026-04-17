import { INestApplication } from '@nestjs/common'
import { DataSource } from 'typeorm'
import request from 'supertest'
import { createTestApp, cleanDatabase } from './setup-e2e'
import { createAndLoginAdmin, createAndLoginClient } from './auth-helper'
import { createClientEntity } from './factories'

describe('DocumentsController (e2e)', () => {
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

  it('POST /upload cria documento (multipart)', async () => {
    const admin = await createAndLoginAdmin(app, dataSource)
    const c1 = await createClientEntity(dataSource)
    const res = await request(app.getHttpServer())
      .post('/api/v1/documents/upload')
      .set('Authorization', `Bearer ${admin.accessToken}`)
      .field('clientId', c1.id)
      .field('documentType', 'OUTRO')
      .attach('file', Buffer.from('conteudo-fake'), 'test.pdf')
    expect(res.status).toBe(201)
    expect(res.body.originalName).toBe('test.pdf')
    expect(res.body.documentType).toBe('OUTRO')
    expect(res.body.processingStatus).toBe('PENDENTE')
  })

  it('GET /:id/download retorna headers + stream', async () => {
    const admin = await createAndLoginAdmin(app, dataSource)
    const c1 = await createClientEntity(dataSource)
    const upload = await request(app.getHttpServer())
      .post('/api/v1/documents/upload')
      .set('Authorization', `Bearer ${admin.accessToken}`)
      .field('clientId', c1.id)
      .field('documentType', 'OUTRO')
      .attach('file', Buffer.from('hello world'), 'hello.txt')

    const res = await request(app.getHttpServer())
      .get(`/api/v1/documents/${upload.body.id}/download`)
      .set('Authorization', `Bearer ${admin.accessToken}`)
    expect(res.status).toBe(200)
    expect(res.headers['content-disposition']).toContain('attachment')
    expect(res.headers['content-disposition']).toContain('hello.txt')
  })

  it('DELETE /:id soft-delete (isDeleted=true, some da listagem)', async () => {
    const admin = await createAndLoginAdmin(app, dataSource)
    const c1 = await createClientEntity(dataSource)
    const upload = await request(app.getHttpServer())
      .post('/api/v1/documents/upload')
      .set('Authorization', `Bearer ${admin.accessToken}`)
      .field('clientId', c1.id)
      .field('documentType', 'OUTRO')
      .attach('file', Buffer.from('x'), 'x.pdf')

    const del = await request(app.getHttpServer())
      .delete(`/api/v1/documents/${upload.body.id}`)
      .set('Authorization', `Bearer ${admin.accessToken}`)
    expect(del.status).toBe(204)

    const list = await request(app.getHttpServer())
      .get(`/api/v1/documents?clientId=${c1.id}`)
      .set('Authorization', `Bearer ${admin.accessToken}`)
    expect(list.body.total).toBe(0)
  })

  it('CLIENT upload força seu próprio clientId (não pode forjar)', async () => {
    const c1 = await createClientEntity(dataSource)
    const c2 = await createClientEntity(dataSource)
    const session = await createAndLoginClient(app, dataSource, c1.id)
    const res = await request(app.getHttpServer())
      .post('/api/v1/documents/upload')
      .set('Authorization', `Bearer ${session.accessToken}`)
      .field('clientId', c2.id)
      .field('documentType', 'OUTRO')
      .attach('file', Buffer.from('x'), 'x.pdf')
    expect(res.status).toBe(201)
    expect(res.body.clientId).toBe(c1.id)
  })
})
