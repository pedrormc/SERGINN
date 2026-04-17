import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Modal } from './Modal'

describe('Modal', () => {
  it('não renderiza quando open=false', () => {
    render(
      <Modal open={false} onClose={() => undefined}>
        conteudo
      </Modal>,
    )
    expect(screen.queryByText('conteudo')).toBeNull()
  })

  it('renderiza conteúdo e título quando open=true', () => {
    render(
      <Modal open onClose={() => undefined} title="Titulo">
        conteudo
      </Modal>,
    )
    expect(screen.getByText('Titulo')).toBeInTheDocument()
    expect(screen.getByText('conteudo')).toBeInTheDocument()
  })

  it('chama onClose ao clicar no botão fechar', async () => {
    const onClose = vi.fn()
    render(
      <Modal open onClose={onClose} title="T">
        x
      </Modal>,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Fechar' }))
    expect(onClose).toHaveBeenCalled()
  })

  it('chama onClose ao pressionar ESC', async () => {
    const onClose = vi.fn()
    render(
      <Modal open onClose={onClose}>
        x
      </Modal>,
    )
    await userEvent.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalled()
  })

  it('aplica largura lg', () => {
    const { container } = render(
      <Modal open onClose={() => undefined} width="lg">
        x
      </Modal>,
    )
    const inner = container.querySelector('.max-w-3xl')
    expect(inner).not.toBeNull()
  })
})
