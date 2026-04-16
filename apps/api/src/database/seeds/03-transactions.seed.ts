import { DataSource } from 'typeorm'
import {
  Transaction,
  TransactionStatus,
  TransactionType,
} from '../../modules/transactions/transaction.entity'
import { SeededClients } from './02-clients.seed'

interface TxSeed {
  clientKey: keyof SeededClients
  type: TransactionType
  description: string
  counterparty: string
  amount: number
  dueOffsetDays: number
  status: TransactionStatus
  category: string
  costCenter?: string
  paidOffsetDays?: number
}

const SEEDS: TxSeed[] = [
  { clientKey: 'planatel', type: 'RECEIVABLE', description: 'Mensalidade cliente A', counterparty: 'Cliente A', amount: 12500, dueOffsetDays: -10, status: 'PAGO', category: 'RECEITA_SERVICOS', paidOffsetDays: -8 },
  { clientKey: 'planatel', type: 'RECEIVABLE', description: 'Projeto fase 2', counterparty: 'Cliente B', amount: 8500, dueOffsetDays: -3, status: 'PAGO', category: 'RECEITA_SERVICOS', paidOffsetDays: -2 },
  { clientKey: 'planatel', type: 'RECEIVABLE', description: 'Consultoria extra', counterparty: 'Cliente C', amount: 4200, dueOffsetDays: 7, status: 'PENDENTE', category: 'RECEITA_SERVICOS' },
  { clientKey: 'planatel', type: 'PAYABLE', description: 'Cloud AWS', counterparty: 'AWS', amount: 2800, dueOffsetDays: -5, status: 'PAGO', category: 'INSUMOS', paidOffsetDays: -3 },
  { clientKey: 'planatel', type: 'PAYABLE', description: 'Salário equipe', counterparty: 'Folha', amount: 18000, dueOffsetDays: -1, status: 'PAGO', category: 'FOLHA', paidOffsetDays: -1 },
  { clientKey: 'planatel', type: 'PAYABLE', description: 'Fornecedor hardware', counterparty: 'Dell', amount: 6200, dueOffsetDays: 12, status: 'APROVADO', category: 'FORNECEDORES' },
  { clientKey: 'planatel', type: 'PAYABLE', description: 'Assinatura SaaS', counterparty: 'Figma', amount: 450, dueOffsetDays: 5, status: 'AGUARDANDO_APROVACAO', category: 'SOFTWARE' },
  { clientKey: 'planatel', type: 'RECEIVABLE', description: 'Recorrência mensal', counterparty: 'Cliente D', amount: 3500, dueOffsetDays: -20, status: 'ATRASO', category: 'RECEITA_SERVICOS' },

  { clientKey: 'techmax', type: 'RECEIVABLE', description: 'Venda produtos', counterparty: 'Varejo X', amount: 15400, dueOffsetDays: -4, status: 'PAGO', category: 'RECEITA_VENDAS', paidOffsetDays: -3 },
  { clientKey: 'techmax', type: 'RECEIVABLE', description: 'Venda corporativa', counterparty: 'Empresa Y', amount: 9200, dueOffsetDays: 15, status: 'PENDENTE', category: 'RECEITA_VENDAS' },
  { clientKey: 'techmax', type: 'PAYABLE', description: 'Mercadoria estoque', counterparty: 'Distribuidor', amount: 7800, dueOffsetDays: -2, status: 'PAGO', category: 'FORNECEDORES', paidOffsetDays: -2 },
  { clientKey: 'techmax', type: 'PAYABLE', description: 'Aluguel loja', counterparty: 'Imobiliária', amount: 3500, dueOffsetDays: -15, status: 'ATRASO', category: 'ALUGUEL' },
  { clientKey: 'techmax', type: 'PAYABLE', description: 'Energia elétrica', counterparty: 'Enel', amount: 620, dueOffsetDays: 3, status: 'PENDENTE', category: 'UTILIDADES' },

  { clientKey: 'visao', type: 'RECEIVABLE', description: 'Projeto consultoria', counterparty: 'Cliente Z', amount: 22000, dueOffsetDays: -7, status: 'PAGO', category: 'RECEITA_SERVICOS', paidOffsetDays: -5 },
  { clientKey: 'visao', type: 'RECEIVABLE', description: 'Mentoria executiva', counterparty: 'CEO Tech', amount: 5400, dueOffsetDays: 10, status: 'APROVADO', category: 'RECEITA_SERVICOS' },
  { clientKey: 'visao', type: 'PAYABLE', description: 'Marketing digital', counterparty: 'Agência', amount: 2800, dueOffsetDays: 4, status: 'AGUARDANDO_APROVACAO', category: 'MARKETING' },
  { clientKey: 'visao', type: 'PAYABLE', description: 'Contabilidade', counterparty: 'Contador', amount: 1500, dueOffsetDays: -3, status: 'PAGO', category: 'SERVICOS', paidOffsetDays: -2 },

  { clientKey: 'construtech', type: 'RECEIVABLE', description: 'Obra residencial', counterparty: 'Cliente 1', amount: 58000, dueOffsetDays: -30, status: 'ATRASO', category: 'RECEITA_SERVICOS' },
  { clientKey: 'construtech', type: 'RECEIVABLE', description: 'Reforma comercial', counterparty: 'Cliente 2', amount: 32000, dueOffsetDays: 20, status: 'APROVADO', category: 'RECEITA_SERVICOS' },
  { clientKey: 'construtech', type: 'PAYABLE', description: 'Cimento e insumos', counterparty: 'Casa Constr', amount: 18500, dueOffsetDays: -8, status: 'PAGO', category: 'INSUMOS', paidOffsetDays: -6 },
  { clientKey: 'construtech', type: 'PAYABLE', description: 'Mão de obra', counterparty: 'Empreiteira', amount: 24000, dueOffsetDays: -1, status: 'AGUARDANDO_APROVACAO', category: 'FOLHA' },
  { clientKey: 'construtech', type: 'PAYABLE', description: 'Equipamentos', counterparty: 'Locadora', amount: 5200, dueOffsetDays: -20, status: 'ATRASO', category: 'FORNECEDORES' },

  { clientKey: 'cafe', type: 'RECEIVABLE', description: 'Vendas do mês', counterparty: 'Clientes Loja', amount: 8900, dueOffsetDays: -1, status: 'PAGO', category: 'RECEITA_VENDAS', paidOffsetDays: -1 },
  { clientKey: 'cafe', type: 'PAYABLE', description: 'Grãos de café', counterparty: 'Fazenda X', amount: 3200, dueOffsetDays: 2, status: 'APROVADO', category: 'INSUMOS' },
  { clientKey: 'cafe', type: 'PAYABLE', description: 'Embalagens', counterparty: 'Gráfica', amount: 520, dueOffsetDays: -3, status: 'PAGO', category: 'INSUMOS', paidOffsetDays: -2 },

  { clientKey: 'logistica', type: 'RECEIVABLE', description: 'Fretes janeiro', counterparty: 'Cliente W', amount: 24500, dueOffsetDays: -4, status: 'PAGO', category: 'RECEITA_SERVICOS', paidOffsetDays: -3 },
  { clientKey: 'logistica', type: 'RECEIVABLE', description: 'Fretes fevereiro', counterparty: 'Cliente W', amount: 26000, dueOffsetDays: 12, status: 'PENDENTE', category: 'RECEITA_SERVICOS' },
  { clientKey: 'logistica', type: 'PAYABLE', description: 'Combustível frota', counterparty: 'Posto', amount: 8400, dueOffsetDays: -2, status: 'PAGO', category: 'INSUMOS', paidOffsetDays: -1 },
  { clientKey: 'logistica', type: 'PAYABLE', description: 'Manutenção veículos', counterparty: 'Oficina', amount: 3200, dueOffsetDays: 8, status: 'AGUARDANDO_APROVACAO', category: 'MANUTENCAO' },
  { clientKey: 'logistica', type: 'PAYABLE', description: 'Motoristas', counterparty: 'Folha', amount: 14500, dueOffsetDays: -18, status: 'ATRASO', category: 'FOLHA' },
]

export async function seed(dataSource: DataSource, clients: SeededClients): Promise<number> {
  const repo = dataSource.getRepository(Transaction)

  let created = 0
  for (const s of SEEDS) {
    const client = clients[s.clientKey]
    if (!client || typeof client === 'string') continue
    const clientId = client.id

    const description = s.description
    const dueDate = offsetDateStr(s.dueOffsetDays)
    const exists = await repo.findOne({
      where: { clientId, description, dueDate, type: s.type },
    })
    if (exists) continue

    const paidAt =
      s.paidOffsetDays !== undefined ? offsetDateStr(s.paidOffsetDays) : null

    const tx = repo.create({
      type: s.type,
      description,
      counterparty: s.counterparty,
      amount: s.amount,
      dueDate,
      paidAt,
      status: s.status,
      category: s.category,
      costCenter: s.costCenter ?? null,
      documentUrl: null,
      approvedById: null,
      approvedAt: null,
      clientId,
    })
    await repo.save(tx)
    created++
  }
  return created
}

function offsetDateStr(days: number): string {
  const d = new Date()
  d.setUTCHours(0, 0, 0, 0)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}
