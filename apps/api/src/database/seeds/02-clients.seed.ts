import { DataSource } from 'typeorm'
import { Client } from '../../modules/clients/client.entity'
import { BankAccount } from '../../modules/clients/bank-account.entity'
import { User } from '../../modules/users/user.entity'

export interface SeededClients {
  planatel: Client
  techmax: Client
  visao: Client
  construtech: Client
  cafe: Client
  logistica: Client
  stoneAccountId: string
}

interface ClientSeedInput {
  companyName: string
  cnpj: string
  segment: string
  plan: 'BASICO' | 'COMPLETO' | 'PREMIUM'
  mrr: number
  healthStatus: 'SAUDAVEL' | 'ALERTA' | 'CRITICO'
  healthScore: number
  analystEmail: string
}

export async function seed(dataSource: DataSource): Promise<SeededClients> {
  const clients = dataSource.getRepository(Client)
  const accounts = dataSource.getRepository(BankAccount)
  const users = dataSource.getRepository(User)

  const ana = await users.findOne({ where: { email: 'ana@finexbpo.com.br' } })
  const pedro = await users.findOne({ where: { email: 'pedro@finexbpo.com.br' } })
  if (!ana || !pedro) throw new Error('Analistas Ana e Pedro precisam estar criados')

  const inputs: ClientSeedInput[] = [
    {
      companyName: 'Planatel Ltda',
      cnpj: '12.345.678/0001-01',
      segment: 'Tecnologia',
      plan: 'PREMIUM',
      mrr: 4500,
      healthStatus: 'SAUDAVEL',
      healthScore: 92,
      analystEmail: 'ana@finexbpo.com.br',
    },
    {
      companyName: 'TechMax Comércio',
      cnpj: '23.456.789/0001-02',
      segment: 'Comércio',
      plan: 'COMPLETO',
      mrr: 2800,
      healthStatus: 'ALERTA',
      healthScore: 68,
      analystEmail: 'pedro@finexbpo.com.br',
    },
    {
      companyName: 'Visão Soluções',
      cnpj: '34.567.890/0001-03',
      segment: 'Consultoria',
      plan: 'COMPLETO',
      mrr: 3200,
      healthStatus: 'SAUDAVEL',
      healthScore: 85,
      analystEmail: 'ana@finexbpo.com.br',
    },
    {
      companyName: 'Construtech SP',
      cnpj: '45.678.901/0001-04',
      segment: 'Construção',
      plan: 'PREMIUM',
      mrr: 5200,
      healthStatus: 'CRITICO',
      healthScore: 42,
      analystEmail: 'pedro@finexbpo.com.br',
    },
    {
      companyName: 'Café Gourmet',
      cnpj: '56.789.012/0001-05',
      segment: 'Alimentação',
      plan: 'BASICO',
      mrr: 1500,
      healthStatus: 'SAUDAVEL',
      healthScore: 78,
      analystEmail: 'ana@finexbpo.com.br',
    },
    {
      companyName: 'Logística Rápida',
      cnpj: '67.890.123/0001-06',
      segment: 'Logística',
      plan: 'COMPLETO',
      mrr: 3800,
      healthStatus: 'ALERTA',
      healthScore: 65,
      analystEmail: 'pedro@finexbpo.com.br',
    },
  ]

  const analystMap: Record<string, string> = {
    'ana@finexbpo.com.br': ana.id,
    'pedro@finexbpo.com.br': pedro.id,
  }

  const upserted: Client[] = []
  for (const input of inputs) {
    const existing = await clients.findOne({ where: { cnpj: input.cnpj } })
    if (existing) {
      upserted.push(existing)
      continue
    }
    const created = clients.create({
      companyName: input.companyName,
      cnpj: input.cnpj,
      segment: input.segment,
      plan: input.plan,
      mrr: input.mrr,
      healthStatus: input.healthStatus,
      healthScore: input.healthScore,
      analystId: analystMap[input.analystEmail] ?? null,
      isActive: true,
    })
    const saved = await clients.save(created)
    upserted.push(saved)
  }

  const [planatel, techmax, visao, construtech, cafe, logistica] = upserted

  let stoneAccount = await accounts.findOne({
    where: { clientId: planatel.id, bankName: 'Stone' },
  })
  if (!stoneAccount) {
    stoneAccount = await accounts.save(
      accounts.create({
        clientId: planatel.id,
        bankName: 'Stone',
        accountNumber: '12345-6',
        balance: 48500,
        isActive: true,
      }),
    )
  }

  return {
    planatel,
    techmax,
    visao,
    construtech,
    cafe,
    logistica,
    stoneAccountId: stoneAccount.id,
  }
}
