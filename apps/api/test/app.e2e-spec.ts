import { INestApplication } from '@nestjs/common'
import { DataSource } from 'typeorm'
import request from 'supertest'
import { createTestApp, cleanDatabase } from './setup-e2e'

describe('AppController (e2e)', () => {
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

  it('GET /api/v1/clients sem token retorna 401', async () => {
    const res = await request(app.getHttpServer()).get('/api/v1/clients')
    expect(res.status).toBe(401)
  })

  it('aplica helmet: header x-content-type-options=nosniff', async () => {
    const res = await request(app.getHttpServer()).get('/api/v1/clients')
    expect(res.headers['x-content-type-options']).toBe('nosniff')
  })

  it('permite CORS para origin http://localhost:5173', async () => {
    const res = await request(app.getHttpServer())
      .options('/api/v1/auth/login')
      .set('Origin', 'http://localhost:5173')
      .set('Access-Control-Request-Method', 'POST')
      .set('Access-Control-Request-Headers', 'Content-Type')
    expect(['200', '204'].includes(String(res.status))).toBe(true)
    expect(res.headers['access-control-allow-origin']).toBe('http://localhost:5173')
  })

  it('retorna 404 padrão do Nest para rotas inexistentes', async () => {
    const res = await request(app.getHttpServer()).get('/api/v1/rota-que-nao-existe')
    expect(res.status).toBe(404)
    expect(res.body.statusCode).toBe(404)
  })
})
