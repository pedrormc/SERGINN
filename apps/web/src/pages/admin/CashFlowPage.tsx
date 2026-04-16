import { useEffect, useState } from 'react'
import { Card } from '@/components/ui/Card'
import { MetricCard } from '@/components/ui/MetricCard'
import { CashFlowChart } from '@/components/charts/CashFlowChart'
import { DataTable, Column } from '@/components/ui/DataTable'
import { listClients } from '@/services/clients.service'
import {
  getCashFlow,
  getCashFlowProjection,
  getCashFlowSummary,
  type CashFlowSeries,
  type CashFlowSummary,
} from '@/services/cash-flow.service'
import { listTransactions } from '@/services/transactions.service'
import type { Client, Transaction } from '@/types'
import { formatCurrency, formatDate } from '@/utils/format'

export function CashFlowPage() {
  const [clients, setClients] = useState<Client[]>([])
  const [clientId, setClientId] = useState<string>('')
  const [series, setSeries] = useState<CashFlowSeries | null>(null)
  const [summary, setSummary] = useState<CashFlowSummary | null>(null)
  const [inflows, setInflows] = useState<Transaction[]>([])
  const [outflows, setOutflows] = useState<Transaction[]>([])

  useEffect(() => {
    listClients().then((c) => {
      setClients(c)
      if (c.length > 0) setClientId(c[0].id)
    })
  }, [])

  useEffect(() => {
    if (!clientId) return
    Promise.all([
      getCashFlow(clientId, { period: 'weekly' }),
      getCashFlowSummary(clientId),
      getCashFlowProjection(clientId),
      listTransactions({ clientId, type: 'RECEIVABLE', status: 'PENDENTE', limit: 10 }),
      listTransactions({ clientId, type: 'PAYABLE', status: 'PENDENTE', limit: 10 }),
    ])
      .then(([s, sum, _proj, inTx, outTx]) => {
        setSeries(s)
        setSummary(sum)
        setInflows(inTx.items)
        setOutflows(outTx.items)
      })
      .catch(() => {})
  }, [clientId])

  const inflowCols: Column<Transaction>[] = [
    { key: 'desc', header: 'Entrada prevista', render: (r) => r.description },
    { key: 'due', header: 'Data', render: (r) => formatDate(r.dueDate) },
    {
      key: 'val',
      header: 'Valor',
      align: 'right',
      render: (r) => (
        <span className="font-mono text-success">{formatCurrency(Number(r.amount))}</span>
      ),
    },
  ]

  const outflowCols: Column<Transaction>[] = [
    { key: 'desc', header: 'Saída prevista', render: (r) => r.description },
    { key: 'due', header: 'Data', render: (r) => formatDate(r.dueDate) },
    {
      key: 'val',
      header: 'Valor',
      align: 'right',
      render: (r) => (
        <span className="font-mono text-danger">{formatCurrency(Number(r.amount))}</span>
      ),
    },
  ]

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center gap-3">
        <label className="text-[12px] text-text-secondary">Cliente:</label>
        <select
          value={clientId}
          onChange={(e) => setClientId(e.target.value)}
          className="h-9 rounded-input border border-border bg-surface px-3 text-[13px]"
        >
          {clients.map((c) => (
            <option key={c.id} value={c.id}>
              {c.companyName}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <MetricCard
          label="Saldo atual"
          value={formatCurrency(summary?.currentBalance ?? 0)}
          accentColor="#00b37e"
        />
        <MetricCard
          label="Previsto 30 dias"
          value={formatCurrency(summary?.forecast30d ?? 0)}
          accentColor="#2563eb"
        />
        <MetricCard
          label="Entradas 30 dias"
          value={formatCurrency(summary?.inflow30d ?? 0)}
          accentColor="#00b37e"
        />
        <MetricCard
          label="Saídas 30 dias"
          value={formatCurrency(summary?.outflow30d ?? 0)}
          accentColor="#e53e3e"
        />
      </div>

      <Card>
        <h3 className="text-[14px] font-semibold text-text-primary mb-4">
          Fluxo de caixa — realizado vs projetado
        </h3>
        {series ? (
          <CashFlowChart
            labels={series.labels}
            realized={series.realized.inflow.map((v, i) => v - (series.realized.outflow[i] ?? 0))}
            projected={series.projected.inflow.map(
              (v, i) => v - (series.projected.outflow[i] ?? 0),
            )}
          />
        ) : (
          <div className="h-[280px] flex items-center justify-center text-text-muted text-[13px]">
            Carregando…
          </div>
        )}
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <DataTable columns={inflowCols} rows={inflows} getRowKey={(r) => r.id} />
        <DataTable columns={outflowCols} rows={outflows} getRowKey={(r) => r.id} />
      </div>
    </div>
  )
}
