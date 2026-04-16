import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm'
import { User } from '../users/user.entity'

@Entity('reconciliation_matches')
export class ReconciliationMatch {
  @PrimaryGeneratedColumn('uuid')
  id!: string

  @Column({ name: 'bank_statement_id', type: 'uuid' })
  bankStatementId!: string

  @Column({ name: 'transaction_id', type: 'uuid' })
  transactionId!: string

  @Column({ name: 'client_id', type: 'uuid' })
  clientId!: string

  @Column({ name: 'matched_by_id', type: 'uuid' })
  matchedById!: string

  @ManyToOne(() => User)
  @JoinColumn({ name: 'matched_by_id' })
  matchedBy!: User

  @Column({ name: 'matched_at', type: 'timestamp' })
  matchedAt!: Date

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date
}
