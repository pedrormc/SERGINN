import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm'
import { Client } from '../clients/client.entity'
import { BankAccount } from '../clients/bank-account.entity'

export type EntryType = 'CREDIT' | 'DEBIT'

@Entity('bank_statements')
export class BankStatement {
  @PrimaryGeneratedColumn('uuid')
  id!: string

  @Index()
  @Column({ name: 'client_id', type: 'uuid' })
  clientId!: string

  @ManyToOne(() => Client, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'client_id' })
  client!: Client

  @Column({ name: 'bank_account_id', type: 'uuid' })
  bankAccountId!: string

  @ManyToOne(() => BankAccount, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'bank_account_id' })
  bankAccount!: BankAccount

  @Column({ name: 'statement_date', type: 'date' })
  statementDate!: string

  @Column()
  description!: string

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  amount!: number

  @Column({ name: 'entry_type', type: 'enum', enum: ['CREDIT', 'DEBIT'] })
  entryType!: EntryType

  @Column({ name: 'is_matched', default: false })
  isMatched!: boolean

  @Column({ name: 'match_id', type: 'uuid', nullable: true })
  matchId!: string | null

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date
}
