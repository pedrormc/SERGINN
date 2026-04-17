import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Card } from './Card'

describe('Card', () => {
  it('renderiza children', () => {
    render(<Card>Hello</Card>)
    expect(screen.getByText('Hello')).toBeInTheDocument()
  })

  it('padding md por default (rounded-card)', () => {
    const { container } = render(<Card>X</Card>)
    const el = container.firstChild as HTMLElement
    expect(el.className).toContain('rounded-card')
    expect(el.className).toContain('p-5')
  })

  it('padding sm aplica rounded-[10px] p-4', () => {
    const { container } = render(<Card padding="sm">X</Card>)
    const el = container.firstChild as HTMLElement
    expect(el.className).toMatch(/rounded-\[10px\]/)
    expect(el.className).toContain('p-4')
  })

  it('aceita className custom', () => {
    const { container } = render(<Card className="custom-card">X</Card>)
    expect((container.firstChild as HTMLElement).className).toContain('custom-card')
  })

  it('encaminha props HTML extras', () => {
    render(
      <Card data-testid="my-card" role="region">
        X
      </Card>,
    )
    const el = screen.getByTestId('my-card')
    expect(el.getAttribute('role')).toBe('region')
  })
})
