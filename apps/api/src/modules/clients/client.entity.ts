import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm'
import { BankAccount } from './bank-account.entity'

export type PlanType = 'BASICO' | 'COMPLETO' | 'PREMIUM'
export type HealthStatus = 'SAUDAVEL' | 'ALERTA' | 'CRITICO'

@Entity('clients')
export class Client {
  @PrimaryGeneratedColumn('uuid')
  id!: string

  @Column({ name: 'company_name' })
  companyName!: string

  @Index({ unique: true })
  @Column({ unique: true })
  cnpj!: string

  @Column()
  segment!: string

  @Column({ type: 'enum', enum: ['BASICO', 'COMPLETO', 'PREMIUM'] })
  plan!: PlanType

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  mrr!: number

  @Column({
    name: 'health_status',
    type: 'enum',
    enum: ['SAUDAVEL', 'ALERTA', 'CRITICO'],
    default: 'SAUDAVEL',
  })
  healthStatus!: HealthStatus

  @Column({ name: 'health_score', type: 'int', default: 100 })
  healthScore!: number

  @Column({ name: 'analyst_id', type: 'uuid', nullable: true })
  analystId!: string | null

  @ManyToOne('User', { nullable: true })
  @JoinColumn({ name: 'analyst_id' })
  analyst!: unknown

  @Column({ name: 'is_active', default: true })
  isActive!: boolean

  @OneToMany(() => BankAccount, (ba) => ba.client)
  bankAccounts!: BankAccount[]

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date
}
