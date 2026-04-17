import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { LoginPage } from './LoginPage'
import * as authService from '@/services/auth.service'

vi.mock('@/services/auth.service', () => ({
  login: vi.fn(),
  logout: vi.fn(),
  forgotPassword: vi.fn(),
  resetPassword: vi.fn(),
  bootstrapSession: vi.fn(),
}))

function renderPage() {
  return render(
    <MemoryRouter initialEntries={['/login']}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/dashboard" element={<div>Dashboard OK</div>} />
        <Route path="/portal" element={<div>Portal OK</div>} />
        <Route path="/esqueci-senha" element={<div>Esqueci senha OK</div>} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('LoginPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renderiza campos e botão', () => {
    renderPage()
    expect(screen.getByLabelText('E-mail')).toBeInTheDocument()
    expect(screen.getByLabelText('Senha')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Entrar/i })).toBeInTheDocument()
  })

  it('ADMIN logado navega pra /dashboard', async () => {
    vi.mocked(authService.login).mockResolvedValue({
      id: 'u-1',
      email: 'a@a.com',
      name: 'Ana',
      role: 'ADMIN',
      clientId: null,
      avatarUrl: null,
    })
    renderPage()
    await userEvent.type(screen.getByLabelText('E-mail'), 'admin@finex.com')
    await userEvent.type(screen.getByLabelText('Senha'), 'Admin@123')
    await userEvent.click(screen.getByRole('button', { name: /Entrar/i }))
    await waitFor(() => {
      expect(screen.getByText('Dashboard OK')).toBeInTheDocument()
    })
  })

  it('CLIENT logado navega pra /portal', async () => {
    vi.mocked(authService.login).mockResolvedValue({
      id: 'u-2',
      email: 'c@c.com',
      name: 'Cli',
      role: 'CLIENT',
      clientId: 'cli-1',
      avatarUrl: null,
    })
    renderPage()
    await userEvent.type(screen.getByLabelText('E-mail'), 'client@finex.com')
    await userEvent.type(screen.getByLabelText('Senha'), 'Client@123')
    await userEvent.click(screen.getByRole('button', { name: /Entrar/i }))
    await waitFor(() => {
      expect(screen.getByText('Portal OK')).toBeInTheDocument()
    })
  })

  it('mostra erro vindo do axios response.data.message', async () => {
    const { AxiosError } = await import('axios')
    const err = new AxiosError('Request failed')
    err.response = {
      status: 401,
      statusText: 'Unauthorized',
      headers: {},
      config: {} as never,
      data: { message: 'Credenciais inválidas' },
    }
    vi.mocked(authService.login).mockRejectedValue(err)
    renderPage()
    await userEvent.type(screen.getByLabelText('E-mail'), 'x@x.com')
    await userEvent.type(screen.getByLabelText('Senha'), 'bad@pass')
    await userEvent.click(screen.getByRole('button', { name: /Entrar/i }))
    await waitFor(() => {
      expect(screen.getByText(/Credenciais inválidas/i)).toBeInTheDocument()
    })
  })

  it('loading state exibe "Entrando…" enquanto request está pendente', async () => {
    let resolveFn: (value: typeof mockUser) => void = () => undefined
    const mockUser = {
      id: 'u-1',
      email: 'a@a.com',
      name: 'Ana',
      role: 'ADMIN' as const,
      clientId: null,
      avatarUrl: null,
    }
    vi.mocked(authService.login).mockImplementation(
      () => new Promise((resolve) => (resolveFn = resolve)),
    )
    renderPage()
    await userEvent.type(screen.getByLabelText('E-mail'), 'a@a.com')
    await userEvent.type(screen.getByLabelText('Senha'), 'Senha@123')
    await userEvent.click(screen.getByRole('button', { name: /Entrar/i }))
    expect(screen.getByRole('button', { name: /Entrando/i })).toBeInTheDocument()
    resolveFn(mockUser)
    await waitFor(() => {
      expect(screen.queryByText(/Entrando/i)).toBeNull()
    })
  })

  it('link "Esqueci a senha" aponta pra /esqueci-senha', () => {
    renderPage()
    const link = screen.getByRole('link', { name: /Esqueci a senha/i }) as HTMLAnchorElement
    expect(link.getAttribute('href')).toBe('/esqueci-senha')
  })
})
