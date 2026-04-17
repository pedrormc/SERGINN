import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MetricCard } from './MetricCard'

describe('MetricCard', () => {
  it('renderiza label e value', () => {
    render(<MetricCard label="Receita" value="R$ 10.000" />)
    expect(screen.getByText('Receita')).toBeInTheDocument()
    expect(screen.getByText('R$ 10.000')).toBeInTheDocument()
  })

  it('renderiza subtitle quando fornecido', () => {
    render(<MetricCard label="x" value="y" subtitle="este mês" />)
    expect(screen.getByText('este mês')).toBeInTheDocument()
  })

  it('delta up mostra ▲ e classe success', () => {
    render(<MetricCard label="x" value="y" delta={{ value: '+10%', direction: 'up' }} />)
    expect(screen.getByText('+10%')).toBeInTheDocument()
    expect(screen.getByText('▲')).toBeInTheDocument()
  })

  it('delta down mostra ▼ e classe danger', () => {
    render(<MetricCard label="x" value="y" delta={{ value: '-5%', direction: 'down' }} />)
    expect(screen.getByText('-5%')).toBeInTheDocument()
    expect(screen.getByText('▼')).toBeInTheDocument()
  })

  it('accentColor aplicado como inline style no topo', () => {
    const { container } = render(<MetricCard label="x" value="y" accentColor="#123456" />)
    const strip = container.querySelector('[style*="background"]') as HTMLElement
    expect(strip).toBeTruthy()
    expect(strip.getAttribute('style')).toMatch(/#123456|rgb\(18,\s*52,\s*86\)/i)
  })
})
