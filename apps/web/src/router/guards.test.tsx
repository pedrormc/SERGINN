import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { ProtectedRoute, GuestOnly } from './guards'
import { useAuthStore } from '@/store/auth.store'
import * as authService from '@/services/auth.service'
import type { AuthUser } from '@/types'

vi.mock('@/services/auth.service', async () => {
  return {
    login: vi.fn(),
    logout: vi.fn(),
    forgotPassword: vi.fn(),
    resetPassword: vi.fn(),
    bootstrapSession: vi.fn().mockResolvedValue(null),
  }
})

const adminUser: AuthUser = {
  id: 'u-1',
  email: 'admin@x.com',
  name: 'Admin',
  role: 'ADMIN',
  clientId: null,
  avatarUrl: null,
}

const clientUser: AuthUser = {
  id: 'u-2',
  email: 'cli@x.com',
  name: 'Cli',
  role: 'CLIENT',
  clientId: 'cli-1',
  avatarUrl: null,
}

function renderWithRoute(initial: string, el: JSX.Element) {
  return render(
    <MemoryRouter initialEntries={[initial]}>
      <Routes>
        <Route path="/login" element={<div>LOGIN</div>} />
        <Route path="/dashboard" element={<div>DASHBOARD</div>} />
        <Route path="/portal" element={<div>PORTAL</div>} />
        <Route path="/admin" element={el} />
        <Route path="/client-only" element={el} />
        <Route path="/guest" element={el} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('ProtectedRoute', () => {
  beforeEach(() => {
    useAuthStore.getState().reset()
    vi.mocked(authService.bootstrapSession).mockResolvedValue(null)
  })

  it('sem auth redireciona pra /login', async () => {
    renderWithRoute(
      '/admin',
      <ProtectedRoute>
        <div>SECRET</div>
      </ProtectedRoute>,
    )
    await waitFor(() => {
      expect(screen.getByText('LOGIN')).toBeInTheDocument()
    })
  })

  it('auth + role mismatch (ADMIN role required, user CLIENT) redireciona pra /portal', async () => {
    useAuthStore.getState().setAuth(clientUser, 'tok')
    renderWithRoute(
      '/admin',
      <ProtectedRoute roles={['ADMIN']}>
        <div>ADMIN-AREA</div>
      </ProtectedRoute>,
    )
    await waitFor(() => {
      expect(screen.getByText('PORTAL')).toBeInTheDocument()
    })
  })

  it('auth + role correto renderiza children', async () => {
    useAuthStore.getState().setAuth(clientUser, 'tok')
    renderWithRoute(
      '/client-only',
      <ProtectedRoute roles={['CLIENT']}>
        <div>CLIENT-AREA</div>
      </ProtectedRoute>,
    )
    await waitFor(() => {
      expect(screen.getByText('CLIENT-AREA')).toBeInTheDocument()
    })
  })

  it('auth + sem restrição de role renderiza children', async () => {
    useAuthStore.getState().setAuth(adminUser, 'tok')
    renderWithRoute(
      '/admin',
      <ProtectedRoute>
        <div>FREE-AREA</div>
      </ProtectedRoute>,
    )
    await waitFor(() => {
      expect(screen.getByText('FREE-AREA')).toBeInTheDocument()
    })
  })
})

describe('GuestOnly', () => {
  beforeEach(() => {
    useAuthStore.getState().reset()
  })

  it('usuário NÃO autenticado renderiza children', () => {
    renderWithRoute(
      '/guest',
      <GuestOnly>
        <div>LOGIN-PAGE</div>
      </GuestOnly>,
    )
    expect(screen.getByText('LOGIN-PAGE')).toBeInTheDocument()
  })

  it('ADMIN autenticado redireciona para /dashboard', () => {
    useAuthStore.getState().setAuth(adminUser, 'tok')
    renderWithRoute(
      '/guest',
      <GuestOnly>
        <div>LOGIN-PAGE</div>
      </GuestOnly>,
    )
    expect(screen.getByText('DASHBOARD')).toBeInTheDocument()
  })

  it('CLIENT autenticado redireciona para /portal', () => {
    useAuthStore.getState().setAuth(clientUser, 'tok')
    renderWithRoute(
      '/guest',
      <GuestOnly>
        <div>LOGIN-PAGE</div>
      </GuestOnly>,
    )
    expect(screen.getByText('PORTAL')).toBeInTheDocument()
  })
})
