import { useEffect, useState } from 'react'
import { MetricCard } from '@/components/ui/MetricCard'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { StatusDot } from '@/components/ui/StatusDot'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { listClients } from '@/services/clients.service'
import { getTaskSummary, listTasks } from '@/services/tasks.service'
import { getTransactionSummary } from '@/services/transactions.service'
import type { Client, Task } from '@/types'
import type { TaskSummary } from '@/services/tasks.service'
import type { TransactionSummary } from '@/services/transactions.service'
import { formatCompactCurrency } from '@/utils/format'

function healthDot(status: Client['healthStatus']) {
  if (status === 'SAUDAVEL') return <StatusDot color="green" />
  if (status === 'ALERTA') return <StatusDot color="yellow" />
  return <StatusDot color="red" />
}

export function DashboardPage() {
  const [clients, setClients] = useState<Client[]>([])
  const [tasks, setTasks] = useState<Task[]>([])
  const [taskSummary, setTaskSummary] = useState<TaskSummary | null>(null)
  const [txSummary, setTxSummary] = useState<TransactionSummary | null>(null)

  useEffect(() => {
    listClients().then(setClients).catch(() => {})
    listTasks({ status: 'PENDENTE' }).then((t) => setTasks(t.slice(0, 6))).catch(() => {})
    getTaskSummary().then(setTaskSummary).catch(() => {})
    getTransactionSummary().then(setTxSummary).catch(() => {})
  }, [])

  const critical = clients.filter((c) => c.healthStatus === 'CRITICO').length
  const alert = clients.filter((c) => c.healthStatus === 'ALERTA').length
  const pending = txSummary?.PENDENTE.amount ?? 0
  const atraso = txSummary?.ATRASO.amount ?? 0

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          label="Clientes ativos"
          value={clients.filter((c) => c.isActive).length}
          subtitle={`${critical} críticos · ${alert} em alerta`}
          accentColor="#00b37e"
        />
        <MetricCard
          label="Tarefas pendentes"
          value={taskSummary?.pendentes ?? 0}
          subtitle={`${taskSummary?.atrasadas ?? 0} atrasadas`}
          accentColor="#d97706"
        />
        <MetricCard
          label="A pagar (pendente)"
          value={formatCompactCurrency(pending)}
          subtitle="Aguardando liberação"
          accentColor="#2563eb"
        />
        <MetricCard
          label="Em atraso"
          value={formatCompactCurrency(atraso)}
          subtitle="Ação imediata"
          accentColor="#e53e3e"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-[14px] font-semibold text-text-primary">Saúde dos clientes</h3>
            <span className="text-[12px] text-text-muted">{clients.length} clientes</span>
          </div>
          <div className="flex flex-col gap-3">
            {clients.slice(0, 6).map((c) => (
              <div key={c.id} className="flex items-center gap-3">
                {healthDot(c.healthStatus)}
                <div className="flex-1 min-w-0">
                  <div className="text-[13px] font-medium text-text-primary truncate">
                    {c.companyName}
                  </div>
                  <div className="text-[11px] text-text-muted">
                    {c.segment} · Plano {c.plan}
                  </div>
                </div>
                <div className="w-32">
                  <ProgressBar
                    value={c.healthScore}
                    color={
                      c.healthStatus === 'SAUDAVEL'
                        ? '#00b37e'
                        : c.healthStatus === 'ALERTA'
                          ? '#d97706'
                          : '#e53e3e'
                    }
                    showLabel
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-[14px] font-semibold text-text-primary">Tarefas urgentes</h3>
            <Badge variant="yellow">{taskSummary?.risco ?? 0} em risco</Badge>
          </div>
          <div className="flex flex-col gap-2.5">
            {tasks.length === 0 && (
              <div className="text-[12px] text-text-muted">Nenhuma tarefa pendente</div>
            )}
            {tasks.map((t) => (
              <div key={t.id} className="flex items-start gap-2.5">
                <StatusDot
                  color={t.slaStatus === 'ATRASADO' ? 'red' : t.slaStatus === 'RISCO' ? 'yellow' : 'green'}
                />
                <div className="flex-1 min-w-0">
                  <div className="text-[12px] font-medium text-text-primary truncate">
                    {t.title}
                  </div>
                  <div className="text-[10px] text-text-muted">
                    {new Date(t.dueAt).toLocaleDateString('pt-BR')}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card>
        <h3 className="text-[14px] font-semibold text-text-primary mb-4">Status por transação</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {txSummary &&
            Object.entries(txSummary).map(([status, data]) => (
              <div key={status} className="border border-border rounded-input p-3">
                <div className="text-[10px] text-text-muted uppercase tracking-wider mb-1">
                  {status.replace('_', ' ')}
                </div>
                <div className="text-[16px] font-mono font-semibold text-text-primary">
                  {data.count}
                </div>
                <div className="text-[10px] text-text-muted">
                  {formatCompactCurrency(data.amount)}
                </div>
              </div>
            ))}
        </div>
      </Card>
    </div>
  )
}
