import { NavLink } from 'react-router-dom'
import { useAuthStore } from '@/store/auth.store'
import { cn } from '@/utils/cn'
import {
  LogoIcon,
  IconDashboard,
  IconClients,
  IconTasks,
  IconPayables,
  IconReceivables,
  IconReconciliation,
  IconCashFlow,
  IconReports,
  IconDocuments,
  IconPortal,
  IconUsers,
} from './nav-icons'
import { ReactNode } from 'react'

type NavDef = {
  to: string
  label: string
  icon: ReactNode
  badge?: { text: string; variant?: 'default' | 'warn' }
  roles: Array<'ADMIN' | 'CLIENT'>
}

type NavSection = {
  label: string
  items: NavDef[]
}

const sections: NavSection[] = [
  {
    label: 'Principal',
    items: [
      { to: '/dashboard', label: 'Dashboard', icon: <IconDashboard />, roles: ['ADMIN'] },
      { to: '/clientes', label: 'Clientes', icon: <IconClients />, roles: ['ADMIN'] },
      { to: '/tarefas', label: 'Tarefas', icon: <IconTasks />, roles: ['ADMIN'] },
    ],
  },
  {
    label: 'Financeiro',
    items: [
      { to: '/financeiro/pagar', label: 'Contas a Pagar', icon: <IconPayables />, roles: ['ADMIN'] },
      {
        to: '/financeiro/receber',
        label: 'Contas a Receber',
        icon: <IconReceivables />,
        roles: ['ADMIN'],
      },
      { to: '/conciliacao', label: 'Conciliação', icon: <IconReconciliation />, roles: ['ADMIN'] },
      { to: '/fluxo-de-caixa', label: 'Fluxo de Caixa', icon: <IconCashFlow />, roles: ['ADMIN'] },
    ],
  },
  {
    label: 'Relatórios & Docs',
    items: [
      { to: '/relatorios', label: 'Relatórios (DRE)', icon: <IconReports />, roles: ['ADMIN'] },
      { to: '/documentos', label: 'Documentos', icon: <IconDocuments />, roles: ['ADMIN'] },
    ],
  },
  {
    label: 'Administração',
    items: [{ to: '/usuarios', label: 'Usuários', icon: <IconUsers />, roles: ['ADMIN'] }],
  },
  {
    label: 'Visão cliente',
    items: [
      { to: '/portal', label: 'Portal do Cliente', icon: <IconPortal />, roles: ['CLIENT'] },
    ],
  },
]

interface SidebarProps {
  counts?: Partial<Record<string, number>>
}

export function Sidebar({ counts = {} }: SidebarProps) {
  const user = useAuthStore((s) => s.user)
  const role = user?.role ?? 'ADMIN'

  const visibleSections = sections
    .map((section) => ({
      ...section,
      items: section.items.filter((i) => i.roles.includes(role)),
    }))
    .filter((s) => s.items.length > 0)

  const initials =
    user?.name
      ?.split(' ')
      .map((p) => p[0])
      .slice(0, 2)
      .join('')
      .toUpperCase() ?? '??'

  return (
    <nav className="w-[220px] bg-sidebar flex flex-col shrink-0 h-screen overflow-y-auto scrollbar-thin">
      <div className="px-4 pt-5 pb-4 border-b border-white/5">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 bg-accent rounded-md flex items-center justify-center">
            <LogoIcon />
          </div>
          <div>
            <div className="text-[15px] font-semibold text-white tracking-tight leading-none">
              Finex BPO
            </div>
            <div className="text-[10px] text-white/25 mt-0.5 uppercase tracking-wider">
              Financeiro
            </div>
          </div>
        </div>
      </div>

      {visibleSections.map((section) => (
        <div key={section.label} className="px-2 pt-2 pb-1">
          <div className="text-[10px] text-white/20 font-medium uppercase tracking-wider px-2 pt-1 pb-2">
            {section.label}
          </div>
          {section.items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-[9px] px-2.5 py-2 rounded-[7px] text-[13px] transition-colors mb-[1px]',
                  isActive
                    ? 'bg-sidebar-active text-white font-medium'
                    : 'text-white/55 hover:bg-sidebar-hover hover:text-white/80',
                )
              }
            >
              {item.icon}
              <span className="flex-1">{item.label}</span>
              {counts[item.to] !== undefined && (
                <span
                  className={cn(
                    'text-[10px] font-semibold px-[6px] py-[1px] rounded-[10px] leading-4 min-w-[16px] text-center',
                    item.badge?.variant === 'warn' ? 'bg-warning' : 'bg-accent',
                    'text-white',
                  )}
                >
                  {counts[item.to]}
                </span>
              )}
            </NavLink>
          ))}
        </div>
      ))}

      <div className="mt-auto px-2 py-3 border-t border-white/5">
        <div className="flex items-center gap-[9px] px-2.5 py-2 rounded-[7px] text-white/50 hover:bg-sidebar-hover hover:text-white cursor-pointer transition-colors">
          <div
            className="w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-semibold text-white shrink-0"
            style={{ background: 'linear-gradient(135deg,#00b37e,#0ea5e9)' }}
          >
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[12px] font-medium text-white/80 truncate">
              {user?.name ?? '—'}
            </div>
            <div className="text-[11px] text-white/30">
              {user?.role === 'ADMIN' ? 'Administrador' : 'Cliente'}
            </div>
          </div>
        </div>
      </div>
    </nav>
  )
}
