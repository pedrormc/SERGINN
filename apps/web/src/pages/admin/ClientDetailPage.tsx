import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { MetricCard } from '@/components/ui/MetricCard'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { getClient, getClientSummary } from '@/services/clients.service'
import type { Client } from '@/types'
import type { ClientSummary } from '@/services/clients.service'
import { formatCnpj, formatCurrency } from '@/utils/format'

export function ClientDetailPage() {
  const { id = '' } = useParams<{ id: string }>()
  const [client, setClient] = useState<Client | null>(null)
  const [summary, setSummary] = useState<ClientSummary | null>(null)

  useEffect(() => {
    getClient(id).then(setClient).catch(() => {})
    getClientSummary(id).then(setSummary).catch(() => {})
  }, [id])

  if (!client) return <div className="text-text-muted text-[13px]">Carregando…</div>

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link to="/clientes" className="text-[12px] text-accent hover:text-accent-hover">
          ← Voltar
        </Link>
        <div className="flex items-center gap-3 mt-2">
          <h1 className="text-2xl font-semibold text-text-primary">{client.companyName}</h1>
          <Badge
            variant={
              client.healthStatus === 'SAUDAVEL'
                ? 'green'
                : client.healthStatus === 'ALERTA'
                  ? 'yellow'
                  : 'red'
            }
          >
            {client.healthStatus}
          </Badge>
        </div>
        <p className="text-[12px] text-text-muted font-mono mt-1">{formatCnpj(client.cnpj)}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <MetricCard
          label="A receber"
          value={formatCurrency(summary?.totalReceivable ?? 0)}
          accentColor="#00b37e"
        />
        <MetricCard
          label="A pagar"
          value={formatCurrency(summary?.totalPayable ?? 0)}
          accentColor="#2563eb"
        />
        <MetricCard
          label="Vencido a receber"
          value={formatCurrency(summary?.overdueReceivable ?? 0)}
          accentColor="#d97706"
        />
        <MetricCard
          label="Vencido a pagar"
          value={formatCurrency(summary?.overduePayable ?? 0)}
          accentColor="#e53e3e"
        />
      </div>

      <Card>
        <h3 className="text-[14px] font-semibold text-text-primary mb-3">Informações</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-[12px]">
          <Info label="Segmento" value={client.segment} />
          <Info label="Plano" value={client.plan} />
          <Info label="MRR" value={formatCurrency(Number(client.mrr))} />
          <Info label="Health score" value={`${client.healthScore}/100`} />
        </div>
        <div className="mt-4">
          <ProgressBar
            value={client.healthScore}
            color={
              client.healthStatus === 'SAUDAVEL'
                ? '#00b37e'
                : client.healthStatus === 'ALERTA'
                  ? '#d97706'
                  : '#e53e3e'
            }
            showLabel
          />
        </div>
      </Card>
    </div>
  )
}

function Info({ label, value }: { label: string; value: string | number }) {
  return (
    <div>
      <div className="text-text-muted text-[10px] uppercase tracking-wider mb-1">{label}</div>
      <div className="text-text-primary font-medium">{value}</div>
    </div>
  )
}
