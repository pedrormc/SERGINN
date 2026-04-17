import { INestApplication } from '@nestjs/common'
import { DataSource } from 'typeorm'
import request from 'supertest'
import { createTestApp, cleanDatabase } from './setup-e2e'
import { createAndLoginAdmin, createAndLoginClient } from './auth-helper'
import { createClientEntity, createTaskEntity } from './factories'

describe('TasksController (e2e)', () => {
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

  it('POST /tasks cria tarefa', async () => {
    const admin = await createAndLoginAdmin(app, dataSource)
    const c1 = await createClientEntity(dataSource)
    const res = await request(app.getHttpServer())
      .post('/api/v1/tasks')
      .set('Authorization', `Bearer ${admin.accessToken}`)
      .send({
        title: 'Conciliar banco',
        taskType: 'CONCILIACAO',
        clientId: c1.id,
        assignedToId: admin.entity.id,
        dueAt: new Date(Date.now() + 86_400_000).toISOString(),
      })
    expect(res.status).toBe(201)
    expect(res.body.title).toBe('Conciliar banco')
    expect(res.body.status).toBe('PENDENTE')
  })

  it('GET /tasks lista paginado', async () => {
    const admin = await createAndLoginAdmin(app, dataSource)
    const c1 = await createClientEntity(dataSource)
    await createTaskEntity(dataSource, c1.id, admin.entity.id)
    await createTaskEntity(dataSource, c1.id, admin.entity.id)
    const res = await request(app.getHttpServer())
      .get('/api/v1/tasks')
      .set('Authorization', `Bearer ${admin.accessToken}`)
    expect(res.status).toBe(200)
    expect(res.body.total).toBe(2)
  })

  it('CLIENT não vê tarefas de outro cliente', async () => {
    const admin = await createAndLoginAdmin(app, dataSource)
    const c1 = await createClientEntity(dataSource)
    const c2 = await createClientEntity(dataSource)
    await createTaskEntity(dataSource, c1.id, admin.entity.id)
    await createTaskEntity(dataSource, c2.id, admin.entity.id)
    const session = await createAndLoginClient(app, dataSource, c1.id)
    const res = await request(app.getHttpServer())
      .get('/api/v1/tasks')
      .set('Authorization', `Bearer ${session.accessToken}`)
    expect(res.status).toBe(200)
    expect(res.body.total).toBe(1)
    expect(res.body.items[0].clientId).toBe(c1.id)
  })

  it('PATCH /tasks/:id/complete marca como CONCLUIDA e isDone=true', async () => {
    const admin = await createAndLoginAdmin(app, dataSource)
    const c1 = await createClientEntity(dataSource)
    const task = await createTaskEntity(dataSource, c1.id, admin.entity.id)
    const res = await request(app.getHttpServer())
      .patch(`/api/v1/tasks/${task.id}/complete`)
      .set('Authorization', `Bearer ${admin.accessToken}`)
    expect(res.status).toBe(200)
    expect(res.body.status).toBe('CONCLUIDA')
    expect(res.body.isDone).toBe(true)
  })

  it('GET /tasks/summary retorna contadores', async () => {
    const admin = await createAndLoginAdmin(app, dataSource)
    const c1 = await createClientEntity(dataSource)
    await createTaskEntity(dataSource, c1.id, admin.entity.id, { status: 'PENDENTE' })
    await createTaskEntity(dataSource, c1.id, admin.entity.id, { status: 'EM_ANDAMENTO' })
    await createTaskEntity(dataSource, c1.id, admin.entity.id, { slaStatus: 'ATRASADO' })
    const res = await request(app.getHttpServer())
      .get('/api/v1/tasks/summary')
      .set('Authorization', `Bearer ${admin.accessToken}`)
    expect(res.status).toBe(200)
    expect(res.body).toHaveProperty('total')
    expect(res.body).toHaveProperty('pendentes')
    expect(res.body).toHaveProperty('emAndamento')
    expect(res.body).toHaveProperty('atrasadas')
    expect(res.body.total).toBe(3)
  })

  it('DELETE /tasks/:id remove tarefa', async () => {
    const admin = await createAndLoginAdmin(app, dataSource)
    const c1 = await createClientEntity(dataSource)
    const task = await createTaskEntity(dataSource, c1.id, admin.entity.id)
    const res = await request(app.getHttpServer())
      .delete(`/api/v1/tasks/${task.id}`)
      .set('Authorization', `Bearer ${admin.accessToken}`)
    expect(res.status).toBe(204)
  })
})
