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

@Entity('tasks')
export class Task {
  @PrimaryGeneratedColumn('uuid')
  id!: string

  @Column()
  title!: string

  @Column({
    name: 'task_type',
    type: 'enum',
    enum: ['CONCILIACAO', 'NF', 'RELATORIO', 'PAGAMENTO', 'FLUXO', 'COBRANCA', 'FOLHA', 'OUTRO'],
  })
  taskType!: TaskType

  @Index()
  @Column({ name: 'client_id', type: 'uuid' })
  clientId!: string

  @ManyToOne(() => Client, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'client_id' })
  client!: Client

  @Column({ name: 'assigned_to_id', type: 'uuid' })
  assignedToId!: string

  @ManyToOne(() => User)
  @JoinColumn({ name: 'assigned_to_id' })
  assignedTo!: User

  @Column({ name: 'due_at', type: 'timestamp' })
  dueAt!: Date

  @Index()
  @Column({
    type: 'enum',
    enum: ['PENDENTE', 'EM_ANDAMENTO', 'REVISAO', 'CONCLUIDA', 'CANCELADA'],
    default: 'PENDENTE',
  })
  status!: TaskStatus

  @Column({
    name: 'sla_status',
    type: 'enum',
    enum: ['OK', 'RISCO', 'ATRASADO'],
    default: 'OK',
  })
  slaStatus!: SlaStatus

  @Column({ name: 'is_done', default: false })
  isDone!: boolean

  @Column({ nullable: true, type: 'text' })
  notes!: string | null

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date
}
