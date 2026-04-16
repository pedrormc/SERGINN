import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { createClient, listClients } from '@/services/clients.service'
import type { Client, HealthStatus, PlanType } from '@/types'
import { formatCnpj } from '@/utils/format'

const healthMap: Record<HealthStatus, { variant: 'green' | 'yellow' | 'red'; label: string }> = {
  SAUDAVEL: { variant: 'green', label: 'Saudável' },
  ALERTA: { variant: 'yellow', label: 'Alerta' },
  CRITICO: { variant: 'red', label: 'Crítico' },
}

export function ClientsPage() {
  const [clients, setClients] = useState<Client[]>([])
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<HealthStatus | 'ALL'>('ALL')
  const [open, setOpen] = useState(false)

  useEffect(() => {
    listClients().then(setClients).catch(() => {})
  }, [])

  const filtered = useMemo(
    () =>
      clients.filter((c) => {
        if (filter !== 'ALL' && c.healthStatus !== filter) return false
        if (search && !c.companyName.toLowerCase().includes(search.toLowerCase())) return false
        return true
      }),
    [clients, search, filter],
  )

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center gap-3 flex-wrap">
        <Input
          placeholder="Buscar cliente…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-64 h-9"
        />
        <div className="flex gap-1 bg-surface border border-border rounded-input p-1">
          {(['ALL', 'SAUDAVEL', 'ALERTA', 'CRITICO'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1 text-[12px] rounded-[6px] transition-colors ${
                filter === f
                  ? 'bg-accent text-white font-medium'
                  : 'text-text-secondary hover:bg-background'
              }`}
            >
              {f === 'ALL' ? 'Todos' : healthMap[f].label}
            </button>
          ))}
        </div>
        <Button className="ml-auto" onClick={() => setOpen(true)}>
          + Novo cliente
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((c) => {
          const h = healthMap[c.healthStatus]
          return (
            <Link to={`/clientes/${c.id}`} key={c.id}>
              <Card className="hover:border-accent transition-colors cursor-pointer h-full">
                <div className="flex items-start justify-between mb-2">
                  <div className="min-w-0">
                    <h3 className="text-[14px] font-semibold text-text-primary truncate">
                      {c.companyName}
                    </h3>
                    <p className="text-[11px] text-text-muted font-mono">{formatCnpj(c.cnpj)}</p>
                  </div>
                  <Badge variant={h.variant}>{h.label}</Badge>
                </div>

                <div className="grid grid-cols-2 gap-2 mt-3 mb-3 text-[12px]">
                  <div>
                    <div className="text-text-muted text-[10px] uppercase tracking-wider">Segmento</div>
                    <div className="text-text-primary">{c.segment}</div>
                  </div>
                  <div>
                    <div className="text-text-muted text-[10px] uppercase tracking-wider">Plano</div>
                    <div className="text-text-primary">{c.plan}</div>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-[11px] mb-1">
                    <span className="text-text-muted">Health score</span>
                    <span className="font-mono font-semibold text-text-primary">{c.healthScore}/100</span>
                  </div>
                  <ProgressBar
                    value={c.healthScore}
                    color={
                      c.healthStatus === 'SAUDAVEL'
                        ? '#00b37e'
                        : c.healthStatus === 'ALERTA'
                          ? '#d97706'
                          : '#e53e3e'
                    }
                  />
                </div>
              </Card>
            </Link>
          )
        })}
      </div>

      {filtered.length === 0 && (
        <div className="text-center text-text-muted py-10 text-[13px]">Nenhum cliente encontrado</div>
      )}

      <NewClientModal
        open={open}
        onClose={() => setOpen(false)}
        onCreated={(c) => setClients((prev) => [c, ...prev])}
      />
    </div>
  )
}

function NewClientModal({
  open,
  onClose,
  onCreated,
}: {
  open: boolean
  onClose: () => void
  onCreated: (c: Client) => void
}) {
  const [companyName, setCompanyName] = useState('')
  const [cnpj, setCnpj] = useState('')
  const [segment, setSegment] = useState('')
  const [plan, setPlan] = useState<PlanType>('COMPLETO')
  const [mrr, setMrr] = useState('0')
  const [loading, setLoading] = useState(false)

  async function onSubmit() {
    setLoading(true)
    try {
      const c = await createClient({ companyName, cnpj, segment, plan, mrr: Number(mrr) })
      onCreated(c)
      onClose()
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Novo cliente">
      <div className="flex flex-col gap-3">
        <Input label="Empresa" value={companyName} onChange={(e) => setCompanyName(e.target.value)} />
        <Input label="CNPJ" value={cnpj} onChange={(e) => setCnpj(e.target.value)} />
        <Input label="Segmento" value={segment} onChange={(e) => setSegment(e.target.value)} />
        <div className="flex flex-col gap-1.5">
          <label className="text-[12px] font-medium text-text-secondary">Plano</label>
          <select
            value={plan}
            onChange={(e) => setPlan(e.target.value as PlanType)}
            className="h-10 rounded-input border border-border bg-surface px-3 text-[13px]"
          >
            <option value="BASICO">Básico</option>
            <option value="COMPLETO">Completo</option>
            <option value="PREMIUM">Premium</option>
          </select>
        </div>
        <Input
          label="MRR (R$)"
          type="number"
          value={mrr}
          onChange={(e) => setMrr(e.target.value)}
        />
        <div className="flex gap-2 justify-end mt-2">
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button onClick={onSubmit} disabled={loading}>
            {loading ? 'Salvando…' : 'Criar cliente'}
          </Button>
        </div>
      </div>
    </Modal>
  )
}
