import { describe, it, expect } from 'vitest'
import {
  formatCurrency,
  formatCompactCurrency,
  formatDate,
  formatDateShort,
  formatCnpj,
  daysUntil,
} from './format'

describe('formatCurrency', () => {
  it('formata em BRL', () => {
    expect(formatCurrency(1234.5)).toMatch(/R\$.*1\.234,50/)
  })

  it('aceita zero', () => {
    expect(formatCurrency(0)).toMatch(/R\$.*0,00/)
  })

  it('aceita valor negativo', () => {
    expect(formatCurrency(-50)).toMatch(/-?R\$.*50,00|R\$.*-50,00/)
  })
})

describe('formatCompactCurrency', () => {
  it('valores >= 1000 usam sufixo k', () => {
    expect(formatCompactCurrency(2500)).toMatch(/R\$\s*2\.5k/)
  })

  it('valores < 1000 usam formato completo', () => {
    expect(formatCompactCurrency(500)).toMatch(/R\$.*500,00/)
  })

  it('valores negativos >= 1000 em módulo também usam k', () => {
    expect(formatCompactCurrency(-1500)).toMatch(/R\$.*-1\.5k/)
  })
})

describe('formatDate', () => {
  it('formata Date completo dd/mm/yyyy', () => {
    expect(formatDate(new Date('2026-04-16T00:00:00.000Z'))).toMatch(/^\d{2}\/\d{2}\/\d{4}$/)
  })

  it('aceita string ISO', () => {
    expect(formatDate('2026-04-16')).toMatch(/^\d{2}\/\d{2}\/\d{4}$/)
  })
})

describe('formatDateShort', () => {
  it('formata dd/mm', () => {
    expect(formatDateShort(new Date('2026-04-16T00:00:00.000Z'))).toMatch(/^\d{2}\/\d{2}$/)
  })
})

describe('formatCnpj', () => {
  it('formata 14 dígitos', () => {
    expect(formatCnpj('12345678000101')).toBe('12.345.678/0001-01')
  })

  it('retorna original se não tem 14 dígitos', () => {
    expect(formatCnpj('abc')).toBe('abc')
  })

  it('aceita CNPJ já mascarado', () => {
    expect(formatCnpj('12.345.678/0001-01')).toBe('12.345.678/0001-01')
  })
})

describe('daysUntil', () => {
  it('retorna 0 para hoje', () => {
    expect(daysUntil(new Date())).toBe(0)
  })

  it('retorna número positivo para futuro', () => {
    const future = new Date(Date.now() + 3 * 86_400_000)
    expect(daysUntil(future)).toBeGreaterThanOrEqual(2)
    expect(daysUntil(future)).toBeLessThanOrEqual(3)
  })

  it('retorna número negativo para passado', () => {
    const past = new Date(Date.now() - 3 * 86_400_000)
    expect(daysUntil(past)).toBeLessThanOrEqual(-2)
  })

  it('aceita string ISO', () => {
    const future = new Date(Date.now() + 5 * 86_400_000).toISOString()
    expect(daysUntil(future)).toBeGreaterThanOrEqual(4)
  })
})
