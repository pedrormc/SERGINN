import { useEffect, useMemo, useState } from 'react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { BarChart } from '@/components/charts/BarChart'
import { useAuthStore } from '@/store/auth.store'
import { getClient, getClientSummary, type ClientSummary } from '@/services/clients.service'
import {
  approveTransaction,
  listTransactions,
  rejectTransaction,
} from '@/services/transactions.service'
import { getCashFlow, type CashFlowSeries } from '@/services/cash-flow.service'
import { listDocuments } from '@/services/documents.service'
import { logout } from '@/services/auth.service'
import type { Client, DocumentItem, Transaction } from '@/types'
import { formatCurrency, formatDate, formatCnpj } from '@/utils/format'
import { useNavigate } from 'react-router-dom'

export function PortalPage() {
  const user = useAuthStore((s) => s.user)
  const navigate = useNavigate()
  const [client, setClient] = useState<Client | null>(null)
  const [summary, setSummary] = useState<ClientSummary | null>(null)
  const [pending, setPending] = useState<Transaction[]>([])
  const [series, setSeries] = useState<CashFlowSeries | null>(null)
  const [docs, setDocs] = useState<DocumentItem[]>([])

  useEffect(() => {
    if (!user?.clientId) return
    const id = user.clientId
    getClient(id).then(setClient).catch(() => {})
    getClientSummary(id).then(setSummary).catch(() => {})
    listTransactions({ clientId: id, status: 'AGUARDANDO_APROVACAO', limit: 20 })
      .then((r) => setPending(r.items))
      .catch(() => {})
    getCashFlow(id, { period: 'weekly' })
      .then(setSeries)
      .catch(() => {})
    listDocuments({ clientId: id, limit: 8 })
      .then((r) => setDocs(r.items))
      .catch(() => {})
  }, [user?.clientId])

  const weeklyInflow = useMemo(
    () => series?.realized.inflow.map((v, i) => v + (series.projected.inflow[i] ?? 0)) ?? [],
    [series],
  )
  const weeklyOutflow = useMemo(
    () => series?.realized.outflow.map((v, i) => v + (series.projected.outflow[i] ?? 0)) ?? [],
    [series],
  )

  async function onApprove(tx: Transaction) {
    await approveTransaction(tx.id)
    setPending((prev) => prev.filter((p) => p.id !== tx.id))
  }
  async function onReject(tx: Transaction) {
    await rejectTransaction(tx.id)
    setPending((prev) => prev.filter((p) => p.id !== tx.id))
  }
  async function onLogout() {
    await logout()
    navigate('/login')
  }

  if (!user?.clientId) {
    return <div className="p-6 text-text-muted">Usuário sem cliente vinculado.</div>
  }

  return (
    <div className="flex flex-col">
      <div className="bg-sidebar text-white px-8 py-8 -m-6 mb-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-semibold">{client?.companyName ?? 'Portal do Cliente'}</h1>
            <p className="text-white/50 text-[12px] font-mono mt-1">
              {client && formatCnpj(client.cnpj)}
            </p>
          </div>
          <Button variant="secondary" onClick={onLogout}>
            Sair
          </Button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <PortalKpi
            label="Saldo"
            value={formatCurrency(
              (summary?.totalReceivable ?? 0) - (summary?.totalPayable ?? 0),
            )}
          />
          <PortalKpi label="Vencendo hoje" value={formatCurrency(summary?.overduePayable ?? 0)} />
          <PortalKpi label="A receber" value={formatCurrency(summary?.totalReceivable ?? 0)} />
          <PortalKpi
            label="Resultado 30d"
            value={formatCurrency((summary?.totalReceivable ?? 0) - (summary?.totalPayable ?? 0))}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <h3 className="text-[14px] font-semibold text-text-primary mb-3">Fluxo semanal</h3>
          {series ? (
            <BarChart
              labels={series.labels}
              inflow={weeklyInflow}
              outflow={weeklyOutflow}
              height={240}
            />
          ) : (
            <div className="h-[240px] flex items-center justify-center text-text-muted text-[13px]">
              Sem dados
            </div>
          )}
        </Card>

        <Card>
          <h3 className="text-[14px] font-semibold text-text-primary mb-3">Aprovações pendentes</h3>
          <div className="flex flex-col gap-3">
            {pending.length === 0 && (
              <div className="text-[12px] text-text-muted">Nenhuma aprovação pendente</div>
            )}
            {pending.map((tx) => (
              <div key={tx.id} className="border border-border rounded-input p-3">
                <div className="flex items-start justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="text-[13px] font-medium truncate">{tx.description}</div>
                    <div className="text-[11px] text-text-muted mt-0.5">
                      {tx.counterparty} · Vence {formatDate(tx.dueDate)}
                    </div>
                  </div>
                  <div className="text-[14px] font-mono font-semibold text-danger">
                    {formatCurrency(Number(tx.amount))}
                  </div>
                </div>
                <div className="flex gap-2 mt-2">
                  <Button size="xs" onClick={() => onApprove(tx)}>
                    Aprovar
                  </Button>
                  <Button size="xs" variant="secondary" onClick={() => onReject(tx)}>
                    Rejeitar
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-4">
        <Card>
          <h3 className="text-[14px] font-semibold text-text-primary mb-3">Documentos recentes</h3>
          <div className="flex flex-col">
            {docs.length === 0 && <div className="text-[12px] text-text-muted">Sem documentos</div>}
            {docs.map((d) => (
              <div
                key={d.id}
                className="flex items-center justify-between py-2 border-b border-border last:border-b-0"
              >
                <div className="min-w-0 flex-1">
                  <div className="text-[13px] truncate">{d.originalName}</div>
                  <div className="text-[11px] text-text-muted">
                    {d.documentType} · {formatDate(d.createdAt)}
                  </div>
                </div>
                <Badge variant="gray">{d.processingStatus}</Badge>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <h3 className="text-[14px] font-semibold text-text-primary mb-3">
            Relatórios disponíveis
          </h3>
          <div className="flex flex-col gap-2">
            <RelItem label="DRE Gerencial · Mês atual" />
            <RelItem label="Aging de recebíveis" />
            <RelItem label="Extrato conciliado" />
          </div>
        </Card>
      </div>
    </div>
  )
}

function PortalKpi({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-white/5 rounded-card p-4 border border-white/10">
      <div className="text-[10px] text-white/40 uppercase tracking-wider mb-1">{label}</div>
      <div className="text-[20px] font-mono font-semibold text-white">{value}</div>
    </div>
  )
}

function RelItem({ label }: { label: string }) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-border last:border-b-0">
      <span className="text-[13px]">{label}</span>
      <Button variant="ghost" size="xs">
        Baixar
      </Button>
    </div>
  )
}
