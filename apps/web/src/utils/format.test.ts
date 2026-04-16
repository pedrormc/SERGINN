import { describe, it, expect } from 'vitest'
import { formatCurrency, formatCnpj, daysUntil } from './format'

describe('formatCurrency', () => {
  it('formata em BRL', () => {
    expect(formatCurrency(1234.5)).toMatch(/R\$.*1\.234,50/)
  })

  it('aceita zero', () => {
    expect(formatCurrency(0)).toMatch(/R\$.*0,00/)
  })
})

describe('formatCnpj', () => {
  it('formata 14 dígitos', () => {
    expect(formatCnpj('12345678000101')).toBe('12.345.678/0001-01')
  })

  it('retorna original se não tem 14 dígitos', () => {
    expect(formatCnpj('abc')).toBe('abc')
  })
})

describe('daysUntil', () => {
  it('retorna 0 para hoje', () => {
    expect(daysUntil(new Date())).toBe(0)
  })
})
