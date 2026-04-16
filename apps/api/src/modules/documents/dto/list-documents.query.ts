import { IsEnum, IsInt, IsOptional, IsUUID, Max, Min } from 'class-validator'

export class ListDocumentsQuery {
  @IsOptional()
  @IsUUID('4')
  clientId?: string

  @IsOptional()
  @IsEnum(['NF_E', 'NFS_E', 'BOLETO', 'EXTRATO', 'CONTRATO', 'COMPROVANTE', 'OUTRO'])
  documentType?: 'NF_E' | 'NFS_E' | 'BOLETO' | 'EXTRATO' | 'CONTRATO' | 'COMPROVANTE' | 'OUTRO'

  @IsOptional()
  @IsEnum(['PENDENTE', 'PROCESSADO', 'IMPORTADO', 'REJEITADO'])
  processingStatus?: 'PENDENTE' | 'PROCESSADO' | 'IMPORTADO' | 'REJEITADO'

  @IsOptional()
  @IsInt()
  @Min(1)
  page?: number = 1

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(200)
  limit?: number = 20
}
