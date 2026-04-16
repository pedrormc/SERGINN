import { IsUUID } from 'class-validator'

export class ImportStatementsDto {
  @IsUUID('4')
  bankAccountId!: string
}
