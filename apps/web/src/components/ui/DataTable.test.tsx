import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { DataTable, Column } from './DataTable'

interface Row {
  id: string
  name: string
  amount: number
}

const columns: Column<Row>[] = [
  { key: 'name', header: 'Nome', render: (r) => r.name },
  { key: 'amount', header: 'Valor', render: (r) => String(r.amount), align: 'right' },
]

describe('DataTable', () => {
  it('renderiza headers e linhas', () => {
    const rows: Row[] = [
      { id: '1', name: 'A', amount: 100 },
      { id: '2', name: 'B', amount: 200 },
    ]
    render(<DataTable columns={columns} rows={rows} getRowKey={(r) => r.id} />)
    expect(screen.getByText('Nome')).toBeInTheDocument()
    expect(screen.getByText('Valor')).toBeInTheDocument()
    expect(screen.getByText('A')).toBeInTheDocument()
    expect(screen.getByText('B')).toBeInTheDocument()
    expect(screen.getByText('100')).toBeInTheDocument()
  })

  it('renderiza empty message quando rows vazio', () => {
    render(
      <DataTable
        columns={columns}
        rows={[]}
        getRowKey={(r) => r.id}
        emptyMessage="Nada aqui"
      />,
    )
    expect(screen.getByText('Nada aqui')).toBeInTheDocument()
  })

  it('default empty message "Sem resultados"', () => {
    render(<DataTable columns={columns} rows={[]} getRowKey={(r) => r.id} />)
    expect(screen.getByText('Sem resultados')).toBeInTheDocument()
  })

  it('onRowClick dispara ao clicar na linha', async () => {
    const onRowClick = vi.fn()
    const rows: Row[] = [{ id: '1', name: 'A', amount: 10 }]
    render(
      <DataTable columns={columns} rows={rows} getRowKey={(r) => r.id} onRowClick={onRowClick} />,
    )
    await userEvent.click(screen.getByText('A'))
    expect(onRowClick).toHaveBeenCalledWith(rows[0])
  })
})
