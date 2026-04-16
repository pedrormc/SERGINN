import { api } from './api'
import type { Task, TaskStatus, SlaStatus } from '@/types'

export interface TaskFilters {
  status?: TaskStatus
  slaStatus?: SlaStatus
  clientId?: string
  assignedToId?: string
  date?: string
}

export async function listTasks(filters: TaskFilters = {}): Promise<Task[]> {
  const { data } = await api.get<Task[]>('/tasks', { params: filters })
  return data
}

export async function completeTask(id: string): Promise<Task> {
  const { data } = await api.patch<Task>(`/tasks/${id}/complete`)
  return data
}

export async function updateTask(id: string, payload: Partial<Task>): Promise<Task> {
  const { data } = await api.patch<Task>(`/tasks/${id}`, payload)
  return data
}

export interface TaskSummary {
  total: number
  pendentes: number
  emAndamento: number
  revisao: number
  concluidasHoje: number
  atrasadas: number
  risco: number
}

export async function getTaskSummary(): Promise<TaskSummary> {
  const { data } = await api.get<TaskSummary>('/tasks/summary')
  return data
}
