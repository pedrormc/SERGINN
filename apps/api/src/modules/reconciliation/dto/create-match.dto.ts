import { IsUUID } from 'class-validator'

export class CreateMatchDto {
  @IsUUID('4')
  statementId!: string

  @IsUUID('4')
  transactionId!: string
}
