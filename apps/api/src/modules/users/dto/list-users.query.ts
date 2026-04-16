import { Transform } from 'class-transformer'
import { IsBoolean, IsEnum, IsInt, IsOptional, Max, Min } from 'class-validator'

export class ListUsersQuery {
  @IsOptional()
  @IsEnum(['ADMIN', 'CLIENT'])
  role?: 'ADMIN' | 'CLIENT'

  @IsOptional()
  @Transform(({ value }) => {
    if (typeof value === 'boolean') return value
    if (typeof value === 'string') return value === 'true'
    return undefined
  })
  @IsBoolean()
  isActive?: boolean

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
