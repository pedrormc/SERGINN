import { useEffect, useMemo, useState } from 'react'
import { MetricCard } from '@/components/ui/MetricCard'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { StatusDot } from '@/components/ui/StatusDot'
import { completeTask, getTaskSummary, listTasks } from '@/services/tasks.service'
import type { Task, TaskStatus } from '@/types'
import type { TaskSummary } from '@/services/tasks.service'

const statusLabel: Record<TaskStatus, string> = {
  PENDENTE: 'Pendentes',
  EM_ANDAMENTO: 'Em andamento',
  REVISAO: 'Em revisão',
  CONCLUIDA: 'Concluídas',
  CANCELADA: 'Canceladas',
}

export function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [summary, setSummary] = useState<TaskSummary | null>(null)
  const [tab, setTab] = useState<TaskStatus | 'ALL'>('ALL')

  useEffect(() => {
    listTasks().then(setTasks).catch(() => {})
    getTaskSummary().then(setSummary).catch(() => {})
  }, [])

  const filtered = useMemo(() => {
    if (tab === 'ALL') return tasks
    return tasks.filter((t) => t.status === tab)
  }, [tasks, tab])

  async function onComplete(t: Task) {
    await completeTask(t.id)
    setTasks((prev) =>
      prev.map((x) => (x.id === t.id ? { ...x, status: 'CONCLUIDA', isDone: true } : x)),
    )
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <MetricCard label="Total" value={summary?.total ?? 0} accentColor="#00b37e" />
        <MetricCard label="Pendentes" value={summary?.pendentes ?? 0} accentColor="#2563eb" />
        <MetricCard
          label="Em risco"
          value={summary?.risco ?? 0}
          accentColor="#d97706"
          subtitle="SLA próximo"
        />
        <MetricCard
          label="Atrasadas"
          value={summary?.atrasadas ?? 0}
          accentColor="#e53e3e"
          subtitle="Ação imediata"
        />
      </div>

      <div className="flex gap-1 bg-surface border border-border rounded-input p-1 w-fit">
        {(['ALL', 'PENDENTE', 'EM_ANDAMENTO', 'REVISAO', 'CONCLUIDA'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-3 py-1.5 text-[12px] rounded-[6px] transition-colors ${
              tab === t
                ? 'bg-accent text-white font-medium'
                : 'text-text-secondary hover:bg-background'
            }`}
          >
            {t === 'ALL' ? 'Todas' : statusLabel[t]}
          </button>
        ))}
      </div>

      <Card padding="sm">
        <div className="flex flex-col">
          {filtered.length === 0 && (
            <div className="text-text-muted text-[13px] py-6 text-center">Sem tarefas</div>
          )}
          {filtered.map((t) => (
            <div
              key={t.id}
              className="flex items-center gap-3 py-3 border-b border-border last:border-b-0"
            >
              <input
                type="checkbox"
                checked={t.isDone}
                onChange={() => !t.isDone && onComplete(t)}
                className="w-4 h-4 accent-accent cursor-pointer"
              />
              <StatusDot
                color={t.slaStatus === 'ATRASADO' ? 'red' : t.slaStatus === 'RISCO' ? 'yellow' : 'green'}
              />
              <div className="flex-1 min-w-0">
                <div
                  className={`text-[13px] font-medium ${t.isDone ? 'text-text-muted line-through' : 'text-text-primary'}`}
                >
                  {t.title}
                </div>
                <div className="text-[11px] text-text-muted">
                  {t.client?.companyName ?? '—'} · {new Date(t.dueAt).toLocaleString('pt-BR')}
                </div>
              </div>
              <Badge variant={t.status === 'CONCLUIDA' ? 'green' : 'gray'}>
                {statusLabel[t.status]}
              </Badge>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
