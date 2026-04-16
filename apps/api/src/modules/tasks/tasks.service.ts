import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { Between, FindOptionsWhere, Repository } from 'typeorm'
import { Task, TaskStatus, SlaStatus } from './task.entity'
import { CreateTaskDto } from './dto/create-task.dto'
import { UpdateTaskDto } from './dto/update-task.dto'
import { ListTasksQuery } from './dto/list-tasks.query'
import { AuthUser } from '../../common/decorators/current-user.decorator'

export interface PaginatedTasks {
  items: Task[]
  total: number
  page: number
  limit: number
}

export interface TasksSummary {
  total: number
  pendentes: number
  emAndamento: number
  revisao: number
  concluidasHoje: number
  atrasadas: number
  risco: number
}

@Injectable()
export class TasksService {
  constructor(@InjectRepository(Task) private readonly tasks: Repository<Task>) {}

  async list(query: ListTasksQuery, user: AuthUser): Promise<PaginatedTasks> {
    const page = query.page && query.page > 0 ? query.page : 1
    const limit = query.limit && query.limit > 0 ? query.limit : 20

    const where: FindOptionsWhere<Task> = {}
    if (user.role === 'CLIENT') {
      if (!user.clientId) return { items: [], total: 0, page, limit }
      where.clientId = user.clientId
    } else if (query.clientId) {
      where.clientId = query.clientId
    }

    if (query.status) where.status = query.status
    if (query.slaStatus) where.slaStatus = query.slaStatus
    if (query.assignedToId) where.assignedToId = query.assignedToId
    if (query.date) {
      const start = new Date(`${query.date}T00:00:00.000Z`)
      const end = new Date(`${query.date}T23:59:59.999Z`)
      where.dueAt = Between(start, end)
    }

    const [items, total] = await this.tasks.findAndCount({
      where,
      order: { dueAt: 'ASC', createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    })
    return { items, total, page, limit }
  }

  async create(dto: CreateTaskDto, user: AuthUser): Promise<Task> {
    if (user.role === 'CLIENT' && user.clientId !== dto.clientId) {
      throw new ForbiddenException('CLIENT não pode criar tarefas para outro cliente')
    }
    const created = this.tasks.create({
      title: dto.title,
      taskType: dto.taskType,
      clientId: dto.clientId,
      assignedToId: dto.assignedToId,
      dueAt: new Date(dto.dueAt),
      status: dto.status ?? 'PENDENTE',
      slaStatus: dto.slaStatus ?? 'OK',
      isDone: false,
      notes: dto.notes ?? null,
    })
    return this.tasks.save(created)
  }

  async getById(id: string, user: AuthUser): Promise<Task> {
    const task = await this.tasks.findOne({ where: { id } })
    if (!task) throw new NotFoundException('Tarefa não encontrada')
    if (user.role === 'CLIENT' && task.clientId !== user.clientId) {
      throw new ForbiddenException('Sem acesso a essa tarefa')
    }
    return task
  }

  async update(id: string, dto: UpdateTaskDto, user: AuthUser): Promise<Task> {
    const task = await this.getById(id, user)
    if (typeof dto.title === 'string') task.title = dto.title
    if (dto.taskType) task.taskType = dto.taskType
    if (dto.assignedToId) task.assignedToId = dto.assignedToId
    if (dto.dueAt) task.dueAt = new Date(dto.dueAt)
    if (dto.status) task.status = dto.status
    if (dto.slaStatus) task.slaStatus = dto.slaStatus
    if (typeof dto.isDone === 'boolean') task.isDone = dto.isDone
    if (dto.notes !== undefined) task.notes = dto.notes
    return this.tasks.save(task)
  }

  async remove(id: string, user: AuthUser): Promise<void> {
    const task = await this.getById(id, user)
    await this.tasks.remove(task)
  }

  async complete(id: string, user: AuthUser): Promise<Task> {
    const task = await this.getById(id, user)
    task.status = 'CONCLUIDA'
    task.isDone = true
    return this.tasks.save(task)
  }

  async summary(user: AuthUser): Promise<TasksSummary> {
    const clientFilterCid = user.role === 'CLIENT' ? user.clientId : null
    if (user.role === 'CLIENT' && !clientFilterCid) {
      return {
        total: 0,
        pendentes: 0,
        emAndamento: 0,
        revisao: 0,
        concluidasHoje: 0,
        atrasadas: 0,
        risco: 0,
      }
    }

    const byStatusQb = this.tasks
      .createQueryBuilder('t')
      .select('t.status', 'status')
      .addSelect('COUNT(*)', 'count')
      .groupBy('t.status')
    if (clientFilterCid) byStatusQb.andWhere('t.client_id = :cid', { cid: clientFilterCid })
    const rowsByStatus = await byStatusQb.getRawMany<{ status: TaskStatus; count: string }>()

    const bySlaQb = this.tasks
      .createQueryBuilder('t')
      .select('t.sla_status', 'slaStatus')
      .addSelect('COUNT(*)', 'count')
      .groupBy('t.sla_status')
    if (clientFilterCid) bySlaQb.andWhere('t.client_id = :cid', { cid: clientFilterCid })
    const rowsBySla = await bySlaQb.getRawMany<{ slaStatus: SlaStatus; count: string }>()

    const startToday = new Date()
    startToday.setHours(0, 0, 0, 0)
    const endToday = new Date()
    endToday.setHours(23, 59, 59, 999)

    const concluidasHojeQb = this.tasks
      .createQueryBuilder('t')
      .where('t.status = :st', { st: 'CONCLUIDA' })
      .andWhere('t.updated_at BETWEEN :s AND :e', { s: startToday, e: endToday })
    if (clientFilterCid) concluidasHojeQb.andWhere('t.client_id = :cid', { cid: clientFilterCid })
    const concluidasHoje = await concluidasHojeQb.getCount()

    const sumStatus = (s: TaskStatus) =>
      Number(rowsByStatus.find((r) => r.status === s)?.count ?? 0)

    const sumSla = (s: SlaStatus) =>
      Number(rowsBySla.find((r) => r.slaStatus === s)?.count ?? 0)

    const total = rowsByStatus.reduce((acc, r) => acc + Number(r.count), 0)

    return {
      total,
      pendentes: sumStatus('PENDENTE'),
      emAndamento: sumStatus('EM_ANDAMENTO'),
      revisao: sumStatus('REVISAO'),
      concluidasHoje,
      atrasadas: sumSla('ATRASADO'),
      risco: sumSla('RISCO'),
    }
  }
}
