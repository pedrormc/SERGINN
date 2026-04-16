import { useEffect, useState } from 'react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { MetricCard } from '@/components/ui/MetricCard'
import { listClients } from '@/services/clients.service'
import {
  getReconciliationSummary,
  getUnmatched,
  match,
  type BankStatementItem,
  type ReconciliationSummary,
} from '@/services/reconciliation.service'
import type { Client, Transaction } from '@/types'
import { formatCurrency, formatDate } from '@/utils/format'

export function ReconciliationPage() {
  const [clients, setClients] = useState<Client[]>([])
  const [clientId, setClientId] = useState<string>('')
  const [bankItems, setBankItems] = useState<BankStatementItem[]>([])
  const [systemItems, setSystemItems] = useState<Transaction[]>([])
  const [selBank, setSelBank] = useState<string | null>(null)
  const [selSystem, setSelSystem] = useState<string | null>(null)
  const [summary, setSummary] = useState<ReconciliationSummary | null>(null)

  useEffect(() => {
    listClients().then((c) => {
      setClients(c)
      if (c.length > 0 && !clientId) setClientId(c[0].id)
    })
  }, [])

  useEffect(() => {
    if (!clientId) return
    Promise.all([getUnmatched(clientId), getReconciliationSummary(clientId)])
      .then(([u, s]) => {
        setBankItems(u.bank)
        setSystemItems(u.system)
        setSummary(s)
      })
      .catch(() => {})
  }, [clientId])

  async function onMatch() {
    if (!selBank || !selSystem) return
    await match(selBank, selSystem)
    setSelBank(null)
    setSelSystem(null)
    const u = await getUnmatched(clientId)
    setBankItems(u.bank)
    setSystemItems(u.system)
    setSummary(await getReconciliationSummary(clientId))
  }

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
          label="Conciliação"
          value={`${(summary?.matchedPercent ?? 0).toFixed(0)}%`}
          accentColor="#00b37e"
        />
        <MetricCard
          label="Total extratos"
          value={summary?.totalStatements ?? 0}
          subtitle={`${summary?.matched ?? 0} conciliados`}
          accentColor="#2563eb"
        />
        <MetricCard
          label="Saldo bancário"
          value={formatCurrency(summary?.balanceBank ?? 0)}
          accentColor="#00b37e"
        />
        <MetricCard
          label="Saldo sistema"
          value={formatCurrency(summary?.balanceSystem ?? 0)}
          accentColor="#d97706"
        />
      </div>

      <div className="flex items-center justify-end">
        <Button onClick={onMatch} disabled={!selBank || !selSystem}>
          Vincular
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card padding="sm">
          <h3 className="text-[13px] font-semibold text-text-primary mb-3">Extrato bancário</h3>
          <div className="flex flex-col gap-2 max-h-[500px] overflow-auto">
            {bankItems.length === 0 && (
              <div className="text-text-muted text-[12px] py-4">Tudo conciliado</div>
            )}
            {bankItems.map((b) => (
              <button
                key={b.id}
                onClick={() => setSelBank(selBank === b.id ? null : b.id)}
                className={`text-left p-3 rounded-input border transition-colors ${
                  selBank === b.id
                    ? 'border-accent bg-accent-dim'
                    : 'border-border hover:border-accent-hover'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="text-[13px] text-text-primary truncate">{b.description}</div>
                    <div className="text-[11px] text-text-muted">{formatDate(b.statementDate)}</div>
                  </div>
                  <div className="text-right">
                    <div
                      className={`text-[13px] font-mono font-medium ${
                        b.entryType === 'CREDIT' ? 'text-success' : 'text-danger'
                      }`}
                    >
                      {b.entryType === 'CREDIT' ? '+' : '-'}
                      {formatCurrency(Number(b.amount))}
                    </div>
                    <Badge variant={b.entryType === 'CREDIT' ? 'green' : 'red'} className="mt-1">
                      {b.entryType}
                    </Badge>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </Card>

        <Card padding="sm">
          <h3 className="text-[13px] font-semibold text-text-primary mb-3">Lançamentos do sistema</h3>
          <div className="flex flex-col gap-2 max-h-[500px] overflow-auto">
            {systemItems.length === 0 && (
              <div className="text-text-muted text-[12px] py-4">Sem lançamentos</div>
            )}
            {systemItems.map((t) => (
              <button
                key={t.id}
                onClick={() => setSelSystem(selSystem === t.id ? null : t.id)}
                className={`text-left p-3 rounded-input border transition-colors ${
                  selSystem === t.id
                    ? 'border-accent bg-accent-dim'
                    : 'border-border hover:border-accent-hover'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="text-[13px] text-text-primary truncate">{t.description}</div>
                    <div className="text-[11px] text-text-muted">
                      {formatDate(t.paidAt ?? t.dueDate)} · {t.counterparty ?? '—'}
                    </div>
                  </div>
                  <div className="text-right">
                    <div
                      className={`text-[13px] font-mono font-medium ${
                        t.type === 'RECEIVABLE' ? 'text-success' : 'text-danger'
                      }`}
                    >
                      {t.type === 'RECEIVABLE' ? '+' : '-'}
                      {formatCurrency(Number(t.amount))}
                    </div>
                    <Badge variant={t.type === 'RECEIVABLE' ? 'green' : 'blue'} className="mt-1">
                      {t.type}
                    </Badge>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}
