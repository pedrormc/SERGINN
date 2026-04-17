import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { useAuthStore } from '@/store/auth.store'
import type { AuthUser } from '@/types'

const adminUser: AuthUser = {
  id: 'u-1',
  email: 'admin@x.com',
  name: 'Ana Silva',
  role: 'ADMIN',
  clientId: null,
  avatarUrl: null,
}

const clientUser: AuthUser = {
  id: 'u-2',
  email: 'cli@x.com',
  name: 'Pedro',
  role: 'CLIENT',
  clientId: 'cli-1',
  avatarUrl: null,
}

function renderSidebar() {
  return render(
    <MemoryRouter>
      <Sidebar />
    </MemoryRouter>,
  )
}

describe('Sidebar', () => {
  beforeEach(() => {
    useAuthStore.getState().reset()
  })

  it('ADMIN vê todos items admin e NÃO vê Portal', () => {
    useAuthStore.getState().setAuth(adminUser, 'tok')
    renderSidebar()
    expect(screen.getByText('Dashboard')).toBeInTheDocument()
    expect(screen.getByText('Clientes')).toBeInTheDocument()
    expect(screen.getByText('Tarefas')).toBeInTheDocument()
    expect(screen.getByText('Contas a Pagar')).toBeInTheDocument()
    expect(screen.getByText('Contas a Receber')).toBeInTheDocument()
    expect(screen.getByText('Conciliação')).toBeInTheDocument()
    expect(screen.getByText('Fluxo de Caixa')).toBeInTheDocument()
    expect(screen.getByText('Relatórios (DRE)')).toBeInTheDocument()
    expect(screen.getByText('Documentos')).toBeInTheDocument()
    expect(screen.getByText('Usuários')).toBeInTheDocument()
    expect(screen.queryByText('Portal do Cliente')).toBeNull()
  })

  it('CLIENT vê APENAS Portal do Cliente', () => {
    useAuthStore.getState().setAuth(clientUser, 'tok')
    renderSidebar()
    expect(screen.getByText('Portal do Cliente')).toBeInTheDocument()
    expect(screen.queryByText('Dashboard')).toBeNull()
    expect(screen.queryByText('Clientes')).toBeNull()
    expect(screen.queryByText('Usuários')).toBeNull()
  })

  it('user null (default ADMIN) renderiza nav admin', () => {
    renderSidebar()
    expect(screen.getByText('Dashboard')).toBeInTheDocument()
  })

  it('initials para "Ana Silva" são "AS"', () => {
    useAuthStore.getState().setAuth(adminUser, 'tok')
    renderSidebar()
    expect(screen.getByText('AS')).toBeInTheDocument()
  })

  it('initials para "Pedro" (nome único) são "P"', () => {
    useAuthStore.getState().setAuth(clientUser, 'tok')
    renderSidebar()
    expect(screen.getByText('P')).toBeInTheDocument()
  })

  it('footer mostra "Administrador" para ADMIN', () => {
    useAuthStore.getState().setAuth(adminUser, 'tok')
    renderSidebar()
    expect(screen.getByText('Administrador')).toBeInTheDocument()
  })

  it('footer mostra "Cliente" para CLIENT', () => {
    useAuthStore.getState().setAuth(clientUser, 'tok')
    renderSidebar()
    expect(screen.getByText('Cliente')).toBeInTheDocument()
  })
})
