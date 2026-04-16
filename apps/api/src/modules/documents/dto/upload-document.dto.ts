import { IsEnum, IsUUID } from 'class-validator'

export class UploadDocumentDto {
  @IsUUID('4')
  clientId!: string

  @IsEnum(['NF_E', 'NFS_E', 'BOLETO', 'EXTRATO', 'CONTRATO', 'COMPROVANTE', 'OUTRO'])
  documentType!: 'NF_E' | 'NFS_E' | 'BOLETO' | 'EXTRATO' | 'CONTRATO' | 'COMPROVANTE' | 'OUTRO'
}
