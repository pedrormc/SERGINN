import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Badge } from './Badge'

describe('Badge', () => {
  it('renderiza o children', () => {
    render(<Badge variant="green">OK</Badge>)
    expect(screen.getByText('OK')).toBeInTheDocument()
  })

  it('aplica classe do variant', () => {
    render(<Badge variant="red">Erro</Badge>)
    const el = screen.getByText('Erro')
    expect(el.className).toContain('text-danger')
  })
})
