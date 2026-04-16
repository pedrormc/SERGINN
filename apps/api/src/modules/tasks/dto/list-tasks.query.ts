import { IsDateString, IsEnum, IsInt, IsOptional, IsUUID, Max, Min } from 'class-validator'

export class ListTasksQuery {
  @IsOptional()
  @IsEnum(['PENDENTE', 'EM_ANDAMENTO', 'REVISAO', 'CONCLUIDA', 'CANCELADA'])
  status?: 'PENDENTE' | 'EM_ANDAMENTO' | 'REVISAO' | 'CONCLUIDA' | 'CANCELADA'

  @IsOptional()
  @IsEnum(['OK', 'RISCO', 'ATRASADO'])
  slaStatus?: 'OK' | 'RISCO' | 'ATRASADO'

  @IsOptional()
  @IsUUID('4')
  clientId?: string

  @IsOptional()
  @IsUUID('4')
  assignedToId?: string

  @IsOptional()
  @IsDateString()
  date?: string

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
