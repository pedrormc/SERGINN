import { useEffect, useState } from 'react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { MetricCard } from '@/components/ui/MetricCard'
import { listClients } from '@/services/clients.service'
import { exportDre, getDre, type DreReport } from '@/services/reports.service'
import type { Client } from '@/types'
import { formatCurrency } from '@/utils/format'

function currentMonth() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

export function ReportsPage() {
  const [clients, setClients] = useState<Client[]>([])
  const [clientId, setClientId] = useState<string>('')
  const [month, setMonth] = useState(currentMonth())
  const [dre, setDre] = useState<DreReport | null>(null)

  useEffect(() => {
    listClients().then((c) => {
      setClients(c)
      if (c.length > 0) setClientId(c[0].id)
    })
  }, [])

  useEffect(() => {
    if (!clientId) return
    getDre(clientId, month).then(setDre).catch(() => {})
  }, [clientId, month])

  async function onExport(format: 'pdf' | 'xlsx') {
    const blob = await exportDre(clientId, format, month)
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `DRE-${month}.${format}`
    a.click()
    URL.revokeObjectURL(url)
  }

  const resultRow = dre?.sections
    .flatMap((s) => s.rows)
    .find((r) => r.label.toLowerCase().includes('resultado'))

  const receitaRow = dre?.sections
    .flatMap((s) => s.rows)
    .find((r) => r.label.toLowerCase().includes('receita líquida'))

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center gap-3 flex-wrap">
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
        <input
          type="month"
          value={month}
          onChange={(e) => setMonth(e.target.value)}
          className="h-9 rounded-input border border-border bg-surface px-3 text-[13px]"
        />
        <div className="ml-auto flex gap-2">
          <Button variant="secondary" onClick={() => onExport('pdf')} disabled={!clientId}>
            PDF
          </Button>
          <Button variant="secondary" onClick={() => onExport('xlsx')} disabled={!clientId}>
            Excel
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <MetricCard
          label="Receita líquida"
          value={formatCurrency(receitaRow?.amount ?? 0)}
          accentColor="#00b37e"
        />
        <MetricCard
          label="Resultado líquido"
          value={formatCurrency(resultRow?.amount ?? 0)}
          accentColor={(resultRow?.amount ?? 0) >= 0 ? '#00b37e' : '#e53e3e'}
        />
      </div>

      <Card padding="sm">
        <h3 className="text-[14px] font-semibold text-text-primary mb-4">DRE Gerencial · {month}</h3>
        <div className="border border-border rounded-input overflow-hidden">
          {dre?.sections.map((section) => (
            <div key={section.title}>
              <div className="bg-[#fafbfc] px-4 py-2 text-[11px] font-semibold text-text-muted uppercase tracking-wider border-b border-border">
                {section.title}
              </div>
              {section.rows.map((row) => (
                <div
                  key={row.label}
                  className={`flex items-center justify-between px-4 py-2 border-b border-border last:border-b-0 text-[13px] ${
                    row.isTotal ? 'font-semibold bg-accent-dim' : ''
                  }`}
                >
                  <span className="text-text-primary">{row.label}</span>
                  <span className="font-mono">{formatCurrency(row.amount)}</span>
                </div>
              ))}
            </div>
          ))}
          {!dre && (
            <div className="text-text-muted text-[13px] p-6 text-center">
              Selecione um cliente
            </div>
          )}
        </div>
      </Card>
    </div>
  )
}
