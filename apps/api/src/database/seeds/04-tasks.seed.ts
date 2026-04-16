import { DataSource } from 'typeorm'
import { Task, TaskStatus, SlaStatus, TaskType } from '../../modules/tasks/task.entity'
import { User } from '../../modules/users/user.entity'
import { SeededClients } from './02-clients.seed'

export interface TaskSeedUsers {
  admin: User
  ana: User
  pedro: User
  lucas: User | null
}

interface TaskSeed {
  title: string
  taskType: TaskType
  clientKey: keyof SeededClients
  assignee: 'admin' | 'ana' | 'pedro'
  dueOffsetDays: number
  status: TaskStatus
  slaStatus: SlaStatus
  isDone: boolean
  notes?: string
}

const SEEDS: TaskSeed[] = [
  { title: 'Conciliar extrato Stone - Planatel', taskType: 'CONCILIACAO', clientKey: 'planatel', assignee: 'ana', dueOffsetDays: 0, status: 'EM_ANDAMENTO', slaStatus: 'OK', isDone: false, notes: 'Importar OFX do dia' },
  { title: 'Emitir NFS-e de abril', taskType: 'NF', clientKey: 'planatel', assignee: 'ana', dueOffsetDays: 2, status: 'PENDENTE', slaStatus: 'OK', isDone: false },
  { title: 'Relatório mensal - TechMax', taskType: 'RELATORIO', clientKey: 'techmax', assignee: 'pedro', dueOffsetDays: -2, status: 'REVISAO', slaStatus: 'ATRASADO', isDone: false },
  { title: 'Programar pagamentos Visão', taskType: 'PAGAMENTO', clientKey: 'visao', assignee: 'ana', dueOffsetDays: 1, status: 'PENDENTE', slaStatus: 'RISCO', isDone: false },
  { title: 'Fluxo de caixa 13 semanas', taskType: 'FLUXO', clientKey: 'construtech', assignee: 'pedro', dueOffsetDays: 3, status: 'PENDENTE', slaStatus: 'OK', isDone: false },
  { title: 'Cobrança de inadimplentes', taskType: 'COBRANCA', clientKey: 'construtech', assignee: 'pedro', dueOffsetDays: -1, status: 'EM_ANDAMENTO', slaStatus: 'ATRASADO', isDone: false },
  { title: 'Folha quinzenal', taskType: 'FOLHA', clientKey: 'logistica', assignee: 'pedro', dueOffsetDays: 5, status: 'PENDENTE', slaStatus: 'OK', isDone: false },
  { title: 'Conciliar cartão Café Gourmet', taskType: 'CONCILIACAO', clientKey: 'cafe', assignee: 'ana', dueOffsetDays: -3, status: 'CONCLUIDA', slaStatus: 'OK', isDone: true },
  { title: 'Relatório DRE Planatel', taskType: 'RELATORIO', clientKey: 'planatel', assignee: 'admin', dueOffsetDays: 4, status: 'PENDENTE', slaStatus: 'OK', isDone: false },
  { title: 'Auditoria TechMax', taskType: 'OUTRO', clientKey: 'techmax', assignee: 'ana', dueOffsetDays: 7, status: 'PENDENTE', slaStatus: 'OK', isDone: false },
]

export async function seed(
  dataSource: DataSource,
  users: TaskSeedUsers,
  clients: SeededClients,
): Promise<number> {
  const repo = dataSource.getRepository(Task)

  const assigneeMap = {
    admin: users.admin.id,
    ana: users.ana.id,
    pedro: users.pedro.id,
  }

  let created = 0
  for (const s of SEEDS) {
    const client = clients[s.clientKey]
    if (!client || typeof client === 'string') continue
    const clientId = client.id

    const due = new Date()
    due.setUTCHours(12, 0, 0, 0)
    due.setUTCDate(due.getUTCDate() + s.dueOffsetDays)

    const exists = await repo.findOne({ where: { title: s.title, clientId } })
    if (exists) continue

    const task = repo.create({
      title: s.title,
      taskType: s.taskType,
      clientId,
      assignedToId: assigneeMap[s.assignee],
      dueAt: due,
      status: s.status,
      slaStatus: s.slaStatus,
      isDone: s.isDone,
      notes: s.notes ?? null,
    })
    await repo.save(task)
    created++
  }
  return created
}
