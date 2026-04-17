import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { ForgotPasswordPage } from './ForgotPasswordPage'
import * as authService from '@/services/auth.service'

vi.mock('@/services/auth.service', () => ({
  login: vi.fn(),
  logout: vi.fn(),
  forgotPassword: vi.fn(),
  resetPassword: vi.fn(),
  bootstrapSession: vi.fn(),
}))

describe('ForgotPasswordPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renderiza formulário inicial', () => {
    render(
      <MemoryRouter>
        <ForgotPasswordPage />
      </MemoryRouter>,
    )
    expect(screen.getByLabelText('E-mail')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Enviar instruções/i })).toBeInTheDocument()
  })

  it('submit chama forgotPassword e mostra confirmação', async () => {
    vi.mocked(authService.forgotPassword).mockResolvedValue({ message: 'Se o e-mail existir...' })
    render(
      <MemoryRouter>
        <ForgotPasswordPage />
      </MemoryRouter>,
    )
    await userEvent.type(screen.getByLabelText('E-mail'), 'user@finex.com')
    await userEvent.click(screen.getByRole('button', { name: /Enviar instruções/i }))
    await waitFor(() => {
      expect(authService.forgotPassword).toHaveBeenCalledWith('user@finex.com')
      expect(screen.getByText(/E-mail enviado/i)).toBeInTheDocument()
    })
  })

  it('loading state "Enviando…" enquanto request pendente', async () => {
    let resolveFn: (value: { message: string }) => void = () => undefined
    vi.mocked(authService.forgotPassword).mockImplementation(
      () => new Promise((resolve) => (resolveFn = resolve)),
    )
    render(
      <MemoryRouter>
        <ForgotPasswordPage />
      </MemoryRouter>,
    )
    await userEvent.type(screen.getByLabelText('E-mail'), 'x@x.com')
    await userEvent.click(screen.getByRole('button', { name: /Enviar/i }))
    expect(screen.getByRole('button', { name: /Enviando/i })).toBeInTheDocument()
    resolveFn({ message: 'ok' })
    await waitFor(() => {
      expect(screen.getByText(/E-mail enviado/i)).toBeInTheDocument()
    })
  })
})
