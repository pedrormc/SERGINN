import { IsEnum, IsOptional } from 'class-validator'

export class UpdateDocumentDto {
  @IsOptional()
  @IsEnum(['NF_E', 'NFS_E', 'BOLETO', 'EXTRATO', 'CONTRATO', 'COMPROVANTE', 'OUTRO'])
  documentType?: 'NF_E' | 'NFS_E' | 'BOLETO' | 'EXTRATO' | 'CONTRATO' | 'COMPROVANTE' | 'OUTRO'

  @IsOptional()
  @IsEnum(['PENDENTE', 'PROCESSADO', 'IMPORTADO', 'REJEITADO'])
  processingStatus?: 'PENDENTE' | 'PROCESSADO' | 'IMPORTADO' | 'REJEITADO'
}
