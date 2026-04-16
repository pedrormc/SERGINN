import {
  IsDateString,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator'

export class UpdateTransactionDto {
  @IsOptional()
  @IsEnum(['PAYABLE', 'RECEIVABLE'])
  type?: 'PAYABLE' | 'RECEIVABLE'

  @IsOptional()
  @IsString()
  description?: string

  @IsOptional()
  @IsString()
  counterparty?: string | null

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  amount?: number

  @IsOptional()
  @IsDateString()
  dueDate?: string

  @IsOptional()
  @IsEnum(['PENDENTE', 'AGUARDANDO_APROVACAO', 'APROVADO', 'PAGO', 'ATRASO', 'CANCELADO'])
  status?: 'PENDENTE' | 'AGUARDANDO_APROVACAO' | 'APROVADO' | 'PAGO' | 'ATRASO' | 'CANCELADO'

  @IsOptional()
  @IsString()
  category?: string | null

  @IsOptional()
  @IsString()
  costCenter?: string | null

  @IsOptional()
  @IsString()
  documentUrl?: string | null
}
