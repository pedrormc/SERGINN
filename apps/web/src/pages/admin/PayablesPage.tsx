import { useEffect, useMemo, useState } from 'react'
import { MetricCard } from '@/components/ui/MetricCard'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { DataTable, Column } from '@/components/ui/DataTable'
import {
  approveTransaction,
  bulkApprove,
  getTransactionSummary,
  listTransactions,
  payTransaction,
  rejectTransaction,
} from '@/services/transactions.service'
import type { Transaction, TransactionStatus } from '@/types'
import type { TransactionSummary } from '@/services/transactions.service'
import { formatCurrency, formatDate } from '@/utils/format'

const statusBadge: Record<TransactionStatus, 'green' | 'yellow' | 'red' | 'blue' | 'gray'> = {
  PENDENTE: 'gray',
  AGUARDANDO_APROVACAO: 'yellow',
  APROVADO: 'blue',
  PAGO: 'green',
  ATRASO: 'red',
  CANCELADO: 'gray',
}

export function PayablesPage() {
  const [txs, setTxs] = useState<Transaction[]>([])
  const [summary, setSummary] = useState<TransactionSummary | null>(null)
  const [selected, setSelected] = useState<Set<string>>(new Set())

  async function load() {
    const r = await listTransactions({ type: 'PAYABLE', limit: 100 })
    setTxs(r.items)
  }

  useEffect(() => {
    load().catch(() => {})
    getTransactionSummary().then(setSummary).catch(() => {})
  }, [])

  function toggle(id: string) {
    setSelected((prev) => {
      const n = new Set(prev)
      if (n.has(id)) n.delete(id)
      else n.add(id)
      return n
    })
  }

  async function doBulkApprove() {
    if (selected.size === 0) return
    await bulkApprove(Array.from(selected))
    setSelected(new Set())
    await load()
  }

  async function onApprove(tx: Transaction) {
    await approveTransaction(tx.id)
    await load()
  }
  async function onReject(tx: Transaction) {
    await rejectTransaction(tx.id)
    await load()
  }
  async function onPay(tx: Transaction) {
    await payTransaction(tx.id)
    await load()
  }

  const columns: Column<Transaction>[] = useMemo(
    () => [
      {
        key: 'select',
        header: (
          <input
            type="checkbox"
            className="accent-accent"
            onChange={(e) => {
              if (e.target.checked) setSelected(new Set(txs.map((t) => t.id)))
              else setSelected(new Set())
            }}
          />
        ),
        render: (r) => (
          <input
            type="checkbox"
            className="accent-accent"
            checked={selected.has(r.id)}
            onChange={() => toggle(r.id)}
            onClick={(e) => e.stopPropagation()}
          />
        ),
        width: '32px',
      },
      { key: 'desc', header: 'Descrição', render: (r) => r.description },
      { key: 'cp', header: 'Fornecedor', render: (r) => r.counterparty ?? '—' },
      { key: 'client', header: 'Cliente', render: (r) => r.client?.companyName ?? '—' },
      {
        key: 'amount',
        header: 'Valor',
        align: 'right',
        render: (r) => (
          <span className="font-mono font-medium">{formatCurrency(Number(r.amount))}</span>
        ),
      },
      { key: 'due', header: 'Vencimento', render: (r) => formatDate(r.dueDate) },
      {
        key: 'status',
        header: 'Status',
        render: (r) => <Badge variant={statusBadge[r.status]}>{r.status.replace('_', ' ')}</Badge>,
      },
      {
        key: 'actions',
        header: 'Ações',
        align: 'right',
        render: (r) => (
          <div className="flex gap-1 justify-end" onClick={(e) => e.stopPropagation()}>
            {(r.status === 'PENDENTE' || r.status === 'AGUARDANDO_APROVACAO') && (
              <>
                <Button size="xs" onClick={() => onApprove(r)}>
                  Aprovar
                </Button>
                <Button size="xs" variant="secondary" onClick={() => onReject(r)}>
                  Rejeitar
                </Button>
              </>
            )}
            {r.status === 'APROVADO' && (
              <Button size="xs" onClick={() => onPay(r)}>
                Pagar
              </Button>
            )}
          </div>
        ),
      },
    ],
    [selected, txs],
  )

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <MetricCard
          label="A pagar"
          value={formatCurrency(summary?.PENDENTE.amount ?? 0)}
          subtitle={`${summary?.PENDENTE.count ?? 0} títulos`}
          accentColor="#2563eb"
        />
        <MetricCard
          label="Aguardando aprovação"
          value={formatCurrency(summary?.AGUARDANDO_APROVACAO.amount ?? 0)}
          subtitle={`${summary?.AGUARDANDO_APROVACAO.count ?? 0} títulos`}
          accentColor="#d97706"
        />
        <MetricCard
          label="Aprovados"
          value={formatCurrency(summary?.APROVADO.amount ?? 0)}
          subtitle={`${summary?.APROVADO.count ?? 0} títulos`}
          accentColor="#00b37e"
        />
        <MetricCard
          label="Em atraso"
          value={formatCurrency(summary?.ATRASO.amount ?? 0)}
          subtitle={`${summary?.ATRASO.count ?? 0} títulos`}
          accentColor="#e53e3e"
        />
      </div>

      <div className="flex items-center gap-2">
        <Button onClick={doBulkApprove} disabled={selected.size === 0}>
          Aprovar selecionados ({selected.size})
        </Button>
      </div>

      <DataTable columns={columns} rows={txs} getRowKey={(r) => r.id} />
    </div>
  )
}
