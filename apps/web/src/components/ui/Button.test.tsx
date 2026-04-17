import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Button } from './Button'

describe('Button', () => {
  it('renderiza o children', () => {
    render(<Button>Click me</Button>)
    expect(screen.getByRole('button', { name: 'Click me' })).toBeInTheDocument()
  })

  it('aplica classe do variant primary por default', () => {
    render(<Button>Go</Button>)
    const btn = screen.getByRole('button')
    expect(btn.className).toContain('bg-accent')
  })

  it('aplica classe de variant danger', () => {
    render(<Button variant="danger">Del</Button>)
    expect(screen.getByRole('button').className).toContain('bg-danger')
  })

  it('aplica tamanho sm', () => {
    render(<Button size="sm">sm</Button>)
    const btn = screen.getByRole('button')
    expect(btn.className).toMatch(/text-\[12px\]/)
  })

  it('dispara onClick ao clicar', async () => {
    const onClick = vi.fn()
    render(<Button onClick={onClick}>Ok</Button>)
    await userEvent.click(screen.getByRole('button'))
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('disabled não dispara onClick', async () => {
    const onClick = vi.fn()
    render(
      <Button onClick={onClick} disabled>
        Ok
      </Button>,
    )
    await userEvent.click(screen.getByRole('button'))
    expect(onClick).not.toHaveBeenCalled()
  })

  it('aceita className custom', () => {
    render(<Button className="extra-class">Ok</Button>)
    expect(screen.getByRole('button').className).toContain('extra-class')
  })
})
