import { IsDateString, IsEnum, IsInt, IsOptional, IsUUID, Max, Min } from 'class-validator'

export class ListTransactionsQuery {
  @IsOptional()
  @IsEnum(['PAYABLE', 'RECEIVABLE'])
  type?: 'PAYABLE' | 'RECEIVABLE'

  @IsOptional()
  @IsUUID('4')
  clientId?: string

  @IsOptional()
  @IsEnum(['PENDENTE', 'AGUARDANDO_APROVACAO', 'APROVADO', 'PAGO', 'ATRASO', 'CANCELADO'])
  status?: 'PENDENTE' | 'AGUARDANDO_APROVACAO' | 'APROVADO' | 'PAGO' | 'ATRASO' | 'CANCELADO'

  @IsOptional()
  @IsDateString()
  startDate?: string

  @IsOptional()
  @IsDateString()
  endDate?: string

  @IsOptional()
  @IsInt()
  @Min(1)
  page?: number = 1

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(500)
  limit?: number = 20
}
