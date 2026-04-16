import { ArrayMinSize, IsArray, IsUUID } from 'class-validator'

export class BulkApproveDto {
  @IsArray()
  @ArrayMinSize(1)
  @IsUUID('4', { each: true })
  ids!: string[]
}
