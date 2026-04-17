import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { ProgressBar } from './ProgressBar'

function getFill(container: HTMLElement): HTMLElement {
  const el = container.querySelector('[style*="width"]')
  if (!el) throw new Error('fill element not found')
  return el as HTMLElement
}

describe('ProgressBar', () => {
  it('valor 50 com max 100 aplica width: 50%', () => {
    const { container } = render(<ProgressBar value={50} max={100} />)
    expect(getFill(container).style.width).toBe('50%')
  })

  it('valor 150 clamp em 100%', () => {
    const { container } = render(<ProgressBar value={150} max={100} />)
    expect(getFill(container).style.width).toBe('100%')
  })

  it('valor -10 clamp em 0%', () => {
    const { container } = render(<ProgressBar value={-10} max={100} />)
    expect(getFill(container).style.width).toBe('0%')
  })

  it('showLabel renderiza "50%" para 50/100', () => {
    render(<ProgressBar value={50} max={100} showLabel />)
    expect(screen.getByText('50%')).toBeInTheDocument()
  })

  it('não renderiza label quando showLabel=false', () => {
    render(<ProgressBar value={50} max={100} />)
    expect(screen.queryByText('50%')).toBeNull()
  })

  it('cor customizada via prop color', () => {
    const { container } = render(<ProgressBar value={50} color="#ff00aa" />)
    const style = getFill(container).getAttribute('style') ?? ''
    expect(style).toMatch(/#ff00aa|rgb\(255,\s*0,\s*170\)/i)
  })

  it('max customizado: valor 5 max 10 → 50%', () => {
    const { container } = render(<ProgressBar value={5} max={10} />)
    expect(getFill(container).style.width).toBe('50%')
  })

  it('arredonda corretamente o label', () => {
    render(<ProgressBar value={33.7} max={100} showLabel />)
    expect(screen.getByText('34%')).toBeInTheDocument()
  })
})
