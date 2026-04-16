import {
  IsDateString,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator'

export class CreateTaskDto {
  @IsString()
  title!: string

  @IsEnum(['CONCILIACAO', 'NF', 'RELATORIO', 'PAGAMENTO', 'FLUXO', 'COBRANCA', 'FOLHA', 'OUTRO'])
  taskType!:
    | 'CONCILIACAO'
    | 'NF'
    | 'RELATORIO'
    | 'PAGAMENTO'
    | 'FLUXO'
    | 'COBRANCA'
    | 'FOLHA'
    | 'OUTRO'

  @IsUUID('4')
  clientId!: string

  @IsUUID('4')
  assignedToId!: string

  @IsDateString()
  dueAt!: string

  @IsOptional()
  @IsEnum(['PENDENTE', 'EM_ANDAMENTO', 'REVISAO', 'CONCLUIDA', 'CANCELADA'])
  status?: 'PENDENTE' | 'EM_ANDAMENTO' | 'REVISAO' | 'CONCLUIDA' | 'CANCELADA'

  @IsOptional()
  @IsEnum(['OK', 'RISCO', 'ATRASADO'])
  slaStatus?: 'OK' | 'RISCO' | 'ATRASADO'

  @IsOptional()
  @IsString()
  notes?: string
}
