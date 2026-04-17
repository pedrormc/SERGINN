import { describe, it, expect } from 'vitest'
import { cn } from './cn'

describe('cn', () => {
  it('concatena strings', () => {
    expect(cn('a', 'b')).toBe('a b')
  })

  it('ignora valores falsy', () => {
    expect(cn('a', false, null, undefined, '', 'b')).toBe('a b')
  })

  it('aceita arrays', () => {
    expect(cn(['a', 'b'], 'c')).toBe('a b c')
  })

  it('aceita objeto condicional', () => {
    expect(cn({ active: true, hidden: false })).toBe('active')
  })

  it('sem args retorna string vazia', () => {
    expect(cn()).toBe('')
  })
})
