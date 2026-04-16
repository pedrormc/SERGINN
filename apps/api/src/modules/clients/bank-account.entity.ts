import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm'
import { Client } from './client.entity'

@Entity('bank_accounts')
export class BankAccount {
  @PrimaryGeneratedColumn('uuid')
  id!: string

  @Column({ name: 'client_id', type: 'uuid' })
  clientId!: string

  @ManyToOne(() => Client, (c) => c.bankAccounts, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'client_id' })
  client!: Client

  @Column({ name: 'bank_name' })
  bankName!: string

  @Column({ name: 'account_number' })
  accountNumber!: string

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  balance!: number

  @Column({ name: 'is_active', default: true })
  isActive!: boolean

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date
}
