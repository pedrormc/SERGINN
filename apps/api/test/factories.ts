import { DataSource } from 'typeorm'
import * as bcrypt from 'bcrypt'
import { User } from '../src/modules/users/user.entity'
import { Client } from '../src/modules/clients/client.entity'
import { BankAccount } from '../src/modules/clients/bank-account.entity'
import { Transaction } from '../src/modules/transactions/transaction.entity'
import { Task } from '../src/modules/tasks/task.entity'
import { Document } from '../src/modules/documents/document.entity'
import { BankStatement } from '../src/modules/reconciliation/bank-statement.entity'

let cnpjCounter = 0

export async function createUserEntity(
  ds: DataSource,
  overrides: Partial<User> & { password?: string } = {},
): Promise<User> {
  const repo = ds.getRepository(User)
  const password = overrides.password ?? 'Admin@123'
  const unique = Math.random().toString(36).slice(2, 8)
  const user = repo.create({
    email: overrides.email ?? `user-${unique}@finexbpo.com.br`,
    passwordHash: await bcrypt.hash(password, 10),
    refreshTokenHash: null,
    role: overrides.role ?? 'ADMIN',
    name: overrides.name ?? 'Test User',
    avatarUrl: overrides.avatarUrl ?? null,
    isActive: overrides.isActive ?? true,
    clientId: overrides.clientId ?? null,
  })
  return repo.save(user)
}

export async function createClientEntity(
  ds: DataSource,
  overrides: Partial<Client> = {},
): Promise<Client> {
  const repo = ds.getRepository(Client)
  cnpjCounter += 1
  const pad = String(cnpjCounter).padStart(14, '0')
  const client = repo.create({
    companyName: overrides.companyName ?? `Empresa ${cnpjCounter}`,
    cnpj: overrides.cnpj ?? pad,
    segment: overrides.segment ?? 'Tecnologia',
    plan: overrides.plan ?? 'COMPLETO',
    mrr: overrides.mrr ?? 5000,
    healthStatus: overrides.healthStatus ?? 'SAUDAVEL',
    healthScore: overrides.healthScore ?? 90,
    analystId: overrides.analystId ?? null,
    isActive: overrides.isActive ?? true,
  })
  return repo.save(client)
}

export async function createBankAccount(
  ds: DataSource,
  clientId: string,
  overrides: Partial<BankAccount> = {},
): Promise<BankAccount> {
  const repo = ds.getRepository(BankAccount)
  const entity = repo.create({
    clientId,
    bankName: overrides.bankName ?? 'Banco Teste',
    accountNumber: overrides.accountNumber ?? '0001-1',
    balance: overrides.balance ?? 0,
    isActive: overrides.isActive ?? true,
  })
  return repo.save(entity)
}

export async function createTransactionEntity(
  ds: DataSource,
  clientId: string,
  overrides: Partial<Transaction> = {},
): Promise<Transaction> {
  const repo = ds.getRepository(Transaction)
  const entity = repo.create({
    type: overrides.type ?? 'PAYABLE',
    description: overrides.description ?? 'Transação de teste',
    counterparty: overrides.counterparty ?? 'Fornecedor X',
    amount: overrides.amount ?? 1000,
    dueDate: overrides.dueDate ?? new Date().toISOString().slice(0, 10),
    paidAt: overrides.paidAt ?? null,
    status: overrides.status ?? 'PENDENTE',
    category: overrides.category ?? null,
    costCenter: overrides.costCenter ?? null,
    documentUrl: overrides.documentUrl ?? null,
    approvedById: overrides.approvedById ?? null,
    approvedAt: overrides.approvedAt ?? null,
    clientId,
  })
  return repo.save(entity)
}

export async function createTaskEntity(
  ds: DataSource,
  clientId: string,
  assignedToId: string,
  overrides: Partial<Task> = {},
): Promise<Task> {
  const repo = ds.getRepository(Task)
  const entity = repo.create({
    title: overrides.title ?? 'Tarefa teste',
    taskType: overrides.taskType ?? 'OUTRO',
    clientId,
    assignedToId,
    dueAt: overrides.dueAt ?? new Date(Date.now() + 24 * 3600 * 1000),
    status: overrides.status ?? 'PENDENTE',
    slaStatus: overrides.slaStatus ?? 'OK',
    isDone: overrides.isDone ?? false,
    notes: overrides.notes ?? null,
  })
  return repo.save(entity)
}

export async function createBankStatementEntity(
  ds: DataSource,
  clientId: string,
  bankAccountId: string,
  overrides: Partial<BankStatement> = {},
): Promise<BankStatement> {
  const repo = ds.getRepository(BankStatement)
  const entity = repo.create({
    clientId,
    bankAccountId,
    statementDate: overrides.statementDate ?? new Date().toISOString().slice(0, 10),
    description: overrides.description ?? 'Lançamento bancário',
    amount: overrides.amount ?? 500,
    entryType: overrides.entryType ?? 'CREDIT',
    isMatched: overrides.isMatched ?? false,
    matchId: overrides.matchId ?? null,
  })
  return repo.save(entity)
}

export async function createDocumentEntity(
  ds: DataSource,
  clientId: string,
  uploadedById: string | null,
  overrides: Partial<Document> = {},
): Promise<Document> {
  const repo = ds.getRepository(Document)
  const entity = repo.create({
    clientId,
    originalName: overrides.originalName ?? 'arquivo.pdf',
    storagePath: overrides.storagePath ?? `${clientId}/fake.pdf`,
    mimeType: overrides.mimeType ?? 'application/pdf',
    sizeBytes: overrides.sizeBytes ?? 1024,
    documentType: overrides.documentType ?? 'OUTRO',
    processingStatus: overrides.processingStatus ?? 'PENDENTE',
    uploadedById,
    isDeleted: overrides.isDeleted ?? false,
  })
  return repo.save(entity)
}
