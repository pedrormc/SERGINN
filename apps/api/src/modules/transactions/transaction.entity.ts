import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm'
import { Client } from '../clients/client.entity'
import { User } from '../users/user.entity'

export type TransactionType = 'PAYABLE' | 'RECEIVABLE'
export type TransactionStatus =
  | 'PENDENTE'
  | 'AGUARDANDO_APROVACAO'
  | 'APROVADO'
  | 'PAGO'
  | 'ATRASO'
  | 'CANCELADO'

@Entity('transactions')
export class Transaction {
  @PrimaryGeneratedColumn('uuid')
  id!: string

  @Column({ type: 'enum', enum: ['PAYABLE', 'RECEIVABLE'] })
  type!: TransactionType

  @Column()
  description!: string

  @Column({ nullable: true, type: 'text' })
  counterparty!: string | null

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  amount!: number

  @Index()
  @Column({ name: 'due_date', type: 'date' })
  dueDate!: string

  @Column({ name: 'paid_at', type: 'date', nullable: true })
  paidAt!: string | null

  @Index()
  @Column({
    type: 'enum',
    enum: ['PENDENTE', 'AGUARDANDO_APROVACAO', 'APROVADO', 'PAGO', 'ATRASO', 'CANCELADO'],
    default: 'PENDENTE',
  })
  status!: TransactionStatus

  @Column({ nullable: true, type: 'text' })
  category!: string | null

  @Column({ name: 'cost_center', nullable: true, type: 'text' })
  costCenter!: string | null

  @Column({ name: 'document_url', nullable: true, type: 'text' })
  documentUrl!: string | null

  @Column({ name: 'approved_by_id', type: 'uuid', nullable: true })
  approvedById!: string | null

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'approved_by_id' })
  approvedBy!: User | null

  @Column({ name: 'approved_at', type: 'timestamp', nullable: true })
  approvedAt!: Date | null

  @Index()
  @Column({ name: 'client_id', type: 'uuid' })
  clientId!: string

  @ManyToOne(() => Client, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'client_id' })
  client!: Client

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date
}
