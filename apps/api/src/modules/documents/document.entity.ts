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
import { User } from '../users/user.entity'

export type DocumentType =
  | 'NF_E'
  | 'NFS_E'
  | 'BOLETO'
  | 'EXTRATO'
  | 'CONTRATO'
  | 'COMPROVANTE'
  | 'OUTRO'

export type ProcessingStatus = 'PENDENTE' | 'PROCESSADO' | 'IMPORTADO' | 'REJEITADO'

@Entity('documents')
export class Document {
  @PrimaryGeneratedColumn('uuid')
  id!: string

  @Index()
  @Column({ name: 'client_id', type: 'uuid' })
  clientId!: string

  @ManyToOne(() => Client, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'client_id' })
  client!: Client

  @Column({ name: 'original_name' })
  originalName!: string

  @Column({ name: 'storage_path' })
  storagePath!: string

  @Column({ name: 'mime_type' })
  mimeType!: string

  @Column({ name: 'size_bytes', type: 'int' })
  sizeBytes!: number

  @Column({
    name: 'document_type',
    type: 'enum',
    enum: ['NF_E', 'NFS_E', 'BOLETO', 'EXTRATO', 'CONTRATO', 'COMPROVANTE', 'OUTRO'],
  })
  documentType!: DocumentType

  @Column({
    name: 'processing_status',
    type: 'enum',
    enum: ['PENDENTE', 'PROCESSADO', 'IMPORTADO', 'REJEITADO'],
    default: 'PENDENTE',
  })
  processingStatus!: ProcessingStatus

  @Column({ name: 'uploaded_by_id', type: 'uuid', nullable: true })
  uploadedById!: string | null

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'uploaded_by_id' })
  uploadedBy!: User | null

  @Column({ name: 'is_deleted', default: false })
  isDeleted!: boolean

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date
}
