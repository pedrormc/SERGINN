import {
  IsBoolean,
  IsDateString,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator'

export class UpdateTaskDto {
  @IsOptional()
  @IsString()
  title?: string

  @IsOptional()
  @IsEnum(['CONCILIACAO', 'NF', 'RELATORIO', 'PAGAMENTO', 'FLUXO', 'COBRANCA', 'FOLHA', 'OUTRO'])
  taskType?:
    | 'CONCILIACAO'
    | 'NF'
    | 'RELATORIO'
    | 'PAGAMENTO'
    | 'FLUXO'
    | 'COBRANCA'
    | 'FOLHA'
    | 'OUTRO'

  @IsOptional()
  @IsUUID('4')
  assignedToId?: string

  @IsOptional()
  @IsDateString()
  dueAt?: string

  @IsOptional()
  @IsEnum(['PENDENTE', 'EM_ANDAMENTO', 'REVISAO', 'CONCLUIDA', 'CANCELADA'])
  status?: 'PENDENTE' | 'EM_ANDAMENTO' | 'REVISAO' | 'CONCLUIDA' | 'CANCELADA'

  @IsOptional()
  @IsEnum(['OK', 'RISCO', 'ATRASADO'])
  slaStatus?: 'OK' | 'RISCO' | 'ATRASADO'

  @IsOptional()
  @IsBoolean()
  isDone?: boolean

  @IsOptional()
  @IsString()
  notes?: string | null
}
