export type UserRole = 'ADMIN' | 'CLIENT'

export interface AuthUser {
  id: string
  email: string
  name: string
  role: UserRole
  clientId: string | null
  avatarUrl: string | null
}

export type PlanType = 'BASICO' | 'COMPLETO' | 'PREMIUM'
export type HealthStatus = 'SAUDAVEL' | 'ALERTA' | 'CRITICO'

export interface Client {
  id: string
  companyName: string
  cnpj: string
  segment: string
  plan: PlanType
  mrr: number
  healthStatus: HealthStatus
  healthScore: number
  analystId: string | null
  analyst?: { id: string; name: string } | null
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export type TransactionType = 'PAYABLE' | 'RECEIVABLE'
export type TransactionStatus =
  | 'PENDENTE'
  | 'AGUARDANDO_APROVACAO'
  | 'APROVADO'
  | 'PAGO'
  | 'ATRASO'
  | 'CANCELADO'

export interface Transaction {
  id: string
  type: TransactionType
  description: string
  counterparty: string | null
  amount: number
  dueDate: string
  paidAt: string | null
  status: TransactionStatus
  category: string | null
  costCenter: string | null
  documentUrl: string | null
  clientId: string
  client?: Client
  approvedById: string | null
  approvedAt: string | null
  createdAt: string
}

export type TaskType =
  | 'CONCILIACAO'
  | 'NF'
  | 'RELATORIO'
  | 'PAGAMENTO'
  | 'FLUXO'
  | 'COBRANCA'
  | 'FOLHA'
  | 'OUTRO'
export type TaskStatus = 'PENDENTE' | 'EM_ANDAMENTO' | 'REVISAO' | 'CONCLUIDA' | 'CANCELADA'
export type SlaStatus = 'OK' | 'RISCO' | 'ATRASADO'

export interface Task {
  id: string
  title: string
  taskType: TaskType
  clientId: string
  client?: Client
  assignedToId: string
  assignedTo?: { id: string; name: string }
  dueAt: string
  status: TaskStatus
  slaStatus: SlaStatus
  isDone: boolean
  notes: string | null
  createdAt: string
}

export type DocumentType =
  | 'NF_E'
  | 'NFS_E'
  | 'BOLETO'
  | 'EXTRATO'
  | 'CONTRATO'
  | 'COMPROVANTE'
  | 'OUTRO'
export type ProcessingStatus = 'PENDENTE' | 'PROCESSADO' | 'IMPORTADO' | 'REJEITADO'

export interface DocumentItem {
  id: string
  clientId: string
  originalName: string
  storagePath: string
  mimeType: string
  sizeBytes: number
  documentType: DocumentType
  processingStatus: ProcessingStatus
  createdAt: string
}

export interface Paginated<T> {
  items: T[]
  total: number
  page: number
  limit: number
}
