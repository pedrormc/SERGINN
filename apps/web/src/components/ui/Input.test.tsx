import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Input } from './Input'

describe('Input', () => {
  it('renderiza label quando fornecido', () => {
    render(<Input label="E-mail" />)
    expect(screen.getByText('E-mail')).toBeInTheDocument()
  })

  it('associa label ao input via htmlFor/id', () => {
    render(<Input label="E-mail" id="email-id" />)
    const label = screen.getByText('E-mail') as HTMLLabelElement
    expect(label.htmlFor).toBe('email-id')
    const input = screen.getByLabelText('E-mail') as HTMLInputElement
    expect(input.id).toBe('email-id')
  })

  it('sem label, não renderiza elemento de texto extra', () => {
    render(<Input placeholder="seu@email.com" />)
    expect(screen.queryByText(/label/i)).toBeNull()
  })

  it('aceita digitação', async () => {
    render(<Input label="Nome" />)
    const input = screen.getByLabelText('Nome') as HTMLInputElement
    await userEvent.type(input, 'Finex')
    expect(input.value).toBe('Finex')
  })

  it('renderiza mensagem de erro e aplica classe de borda vermelha', () => {
    const { container } = render(<Input label="Email" error="inválido" />)
    expect(screen.getByText('inválido')).toBeInTheDocument()
    const input = container.querySelector('input')!
    expect(input.className).toContain('border-danger')
  })
})
