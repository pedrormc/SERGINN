import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/react'
import { StatusDot } from './StatusDot'

describe('StatusDot', () => {
  it('aplica classe bg-success para color=green', () => {
    const { container } = render(<StatusDot color="green" />)
    expect((container.firstChild as HTMLElement).className).toContain('bg-success')
  })

  it('aplica classe bg-danger para color=red', () => {
    const { container } = render(<StatusDot color="red" />)
    expect((container.firstChild as HTMLElement).className).toContain('bg-danger')
  })

  it('pulse=true aplica animate-pulse', () => {
    const { container } = render(<StatusDot color="green" pulse />)
    expect((container.firstChild as HTMLElement).className).toContain('animate-pulse')
  })

  it('pulse=false (default) não aplica animate-pulse', () => {
    const { container } = render(<StatusDot color="green" />)
    expect((container.firstChild as HTMLElement).className).not.toContain('animate-pulse')
  })

  it('aceita className extra', () => {
    const { container } = render(<StatusDot color="blue" className="extra" />)
    expect((container.firstChild as HTMLElement).className).toContain('extra')
  })
})
