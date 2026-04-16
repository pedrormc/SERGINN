import { ReactNode, useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { IconBell, IconSettings, IconChevron } from './nav-icons'
import { useAuthStore } from '@/store/auth.store'
import { listClients } from '@/services/clients.service'
import type { Client } from '@/types'

const titles: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/clientes': 'Clientes',
  '/tarefas': 'Tarefas',
  '/financeiro/pagar': 'Contas a Pagar',
  '/financeiro/receber': 'Contas a Receber',
  '/conciliacao': 'Conciliação Bancária',
  '/fluxo-de-caixa': 'Fluxo de Caixa',
  '/relatorios': 'Relatórios (DRE)',
  '/documentos': 'Documentos',
  '/usuarios': 'Usuários',
  '/portal': 'Portal do Cliente',
}

interface TopbarProps {
  activeClientId?: string | null
  onClientChange?: (id: string | null) => void
  extra?: ReactNode
}

export function Topbar({ activeClientId, onClientChange, extra }: TopbarProps) {
  const { pathname } = useLocation()
  const title =
    Object.entries(titles).find(([path]) => pathname.startsWith(path))?.[1] ?? 'Finex BPO'
  const user = useAuthStore((s) => s.user)

  const [clients, setClients] = useState<Client[]>([])

  useEffect(() => {
    if (user?.role !== 'ADMIN') return
    listClients().then(setClients).catch(() => {})
  }, [user?.role])

  const activeClient = clients.find((c) => c.id === activeClientId)

  return (
    <header className="bg-surface border-b border-border px-6 h-14 flex items-center gap-4 shrink-0">
      <h1 className="text-[15px] font-semibold text-text-primary">{title}</h1>

      {user?.role === 'ADMIN' && (
        <select
          value={activeClientId ?? ''}
          onChange={(e) => onClientChange?.(e.target.value || null)}
          className="ml-auto bg-background border border-border rounded-input px-3 py-1.5 text-[13px] text-text-secondary hover:border-accent focus:outline-none focus:border-accent"
        >
          <option value="">Todos os clientes</option>
          {clients.map((c) => (
            <option key={c.id} value={c.id}>
              {c.companyName}
            </option>
          ))}
        </select>
      )}

      {user?.role !== 'ADMIN' && <div className="ml-auto" />}

      {activeClient && (
        <div className="text-[12px] text-text-muted hidden md:block">
          CNPJ: <span className="font-mono">{activeClient.cnpj}</span>
        </div>
      )}

      {extra}

      <div className="flex items-center gap-2">
        <button className="w-[34px] h-[34px] rounded-input border border-border bg-surface flex items-center justify-center text-text-secondary hover:bg-background hover:text-text-primary transition-colors relative">
          <IconBell className="w-[18px] h-[18px]" />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-danger border-[1.5px] border-surface" />
        </button>
        <button className="w-[34px] h-[34px] rounded-input border border-border bg-surface flex items-center justify-center text-text-secondary hover:bg-background hover:text-text-primary transition-colors">
          <IconSettings className="w-[18px] h-[18px]" />
        </button>
        <IconChevron className="w-3 h-3 text-text-muted hidden" />
      </div>
    </header>
  )
}
