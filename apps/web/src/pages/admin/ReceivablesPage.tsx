import { useEffect, useMemo, useState } from 'react'
import { DataTable, Column } from '@/components/ui/DataTable'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { listTransactions } from '@/services/transactions.service'
import type { Transaction, TransactionStatus } from '@/types'
import { formatCurrency, formatDate, daysUntil } from '@/utils/format'

const statusBadge: Record<TransactionStatus, 'green' | 'yellow' | 'red' | 'blue' | 'gray'> = {
  PENDENTE: 'gray',
  AGUARDANDO_APROVACAO: 'yellow',
  APROVADO: 'blue',
  PAGO: 'green',
  ATRASO: 'red',
  CANCELADO: 'gray',
}

function agingBucket(dueDate: string, status: TransactionStatus): string {
  if (status === 'PAGO') return 'Quitado'
  const d = -daysUntil(dueDate)
  if (d <= 0) return 'Em dia'
  if (d <= 15) return '1-15 dias'
  if (d <= 30) return '16-30 dias'
  if (d <= 60) return '31-60 dias'
  if (d <= 90) return '61-90 dias'
  return '+90 dias'
}

export function ReceivablesPage() {
  const [txs, setTxs] = useState<Transaction[]>([])

  useEffect(() => {
    listTransactions({ type: 'RECEIVABLE', limit: 100 })
      .then((r) => setTxs(r.items))
      .catch(() => {})
  }, [])

  const columns: Column<Transaction>[] = useMemo(
    () => [
      { key: 'desc', header: 'Descrição', render: (r) => r.description },
      { key: 'cp', header: 'Cliente', render: (r) => r.counterparty ?? '—' },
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
        key: 'aging',
        header: 'Aging',
        render: (r) => <span className="text-[12px]">{agingBucket(r.dueDate, r.status)}</span>,
      },
      {
        key: 'status',
        header: 'Status',
        render: (r) => <Badge variant={statusBadge[r.status]}>{r.status.replace('_', ' ')}</Badge>,
      },
      {
        key: 'actions',
        header: 'Ações',
        align: 'right',
        render: (r) =>
          r.status !== 'PAGO' && r.status !== 'CANCELADO' ? (
            <Button size="xs" variant="secondary">
              Cobrar
            </Button>
          ) : null,
      },
    ],
    [],
  )

  return (
    <div className="flex flex-col gap-5">
      <DataTable columns={columns} rows={txs} getRowKey={(r) => r.id} />
    </div>
  )
}
