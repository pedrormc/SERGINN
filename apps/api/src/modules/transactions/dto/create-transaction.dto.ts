import {
  IsDateString,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Min,
} from 'class-validator'

export class CreateTransactionDto {
  @IsEnum(['PAYABLE', 'RECEIVABLE'])
  type!: 'PAYABLE' | 'RECEIVABLE'

  @IsString()
  description!: string

  @IsOptional()
  @IsString()
  counterparty?: string

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  amount!: number

  @IsDateString()
  dueDate!: string

  @IsOptional()
  @IsEnum(['PENDENTE', 'AGUARDANDO_APROVACAO', 'APROVADO', 'PAGO', 'ATRASO', 'CANCELADO'])
  status?: 'PENDENTE' | 'AGUARDANDO_APROVACAO' | 'APROVADO' | 'PAGO' | 'ATRASO' | 'CANCELADO'

  @IsOptional()
  @IsString()
  category?: string

  @IsOptional()
  @IsString()
  costCenter?: string

  @IsOptional()
  @IsString()
  documentUrl?: string

  @IsUUID('4')
  clientId!: string
}
