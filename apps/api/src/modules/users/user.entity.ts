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

export type UserRole = 'ADMIN' | 'CLIENT'

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id!: string

  @Index({ unique: true })
  @Column({ unique: true })
  email!: string

  @Column({ name: 'password_hash' })
  passwordHash!: string

  @Column({ name: 'refresh_token_hash', nullable: true, type: 'text' })
  refreshTokenHash!: string | null

  @Column({ type: 'enum', enum: ['ADMIN', 'CLIENT'] })
  role!: UserRole

  @Column()
  name!: string

  @Column({ name: 'avatar_url', nullable: true, type: 'text' })
  avatarUrl!: string | null

  @Column({ name: 'is_active', default: true })
  isActive!: boolean

  @Column({ name: 'client_id', type: 'uuid', nullable: true })
  clientId!: string | null

  @ManyToOne(() => Client, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'client_id' })
  client!: Client | null

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date
}
