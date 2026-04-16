import 'reflect-metadata'
import { AppDataSource } from '../data-source'
import { seedAdmins, seedClientUser } from './01-users.seed'
import { seed as seedClients } from './02-clients.seed'
import { seed as seedTransactions } from './03-transactions.seed'
import { seed as seedTasks } from './04-tasks.seed'
import { seed as seedBankStatements } from './05-bank-statements.seed'

async function main(): Promise<void> {
  const ds = AppDataSource
  if (!ds.isInitialized) {
    await ds.initialize()
  }

  console.log('[seed] conectado. iniciando...')

  const admins = await seedAdmins(ds)
  console.log('[seed] admins ok')

  const clients = await seedClients(ds)
  console.log('[seed] clientes ok')

  const lucas = await seedClientUser(ds, clients.planatel.id)
  console.log(`[seed] usuário CLIENT Lucas: ${lucas.id}`)

  const users = { admin: admins.admin, ana: admins.ana, pedro: admins.pedro, lucas }

  const txs = await seedTransactions(ds, clients)
  console.log(`[seed] transactions criadas: ${txs}`)

  const tasks = await seedTasks(ds, users, clients)
  console.log(`[seed] tasks criadas: ${tasks}`)

  const stmts = await seedBankStatements(ds, clients)
  console.log(`[seed] extratos criados: ${stmts}`)

  await ds.destroy()
  console.log('[seed] finalizado.')
}

main().catch((err: unknown) => {
  const message = err instanceof Error ? err.message : String(err)
  console.error('[seed] erro:', message)
  if (err instanceof Error && err.stack) console.error(err.stack)
  process.exit(1)
})
