import { Transform } from 'class-transformer'
import { IsBoolean, IsEnum, IsInt, IsOptional, IsString, Max, Min } from 'class-validator'

export class ListClientsQuery {
  @IsOptional()
  @Transform(({ value }) => {
    if (typeof value === 'boolean') return value
    if (typeof value === 'string') return value === 'true'
    return undefined
  })
  @IsBoolean()
  isActive?: boolean

  @IsOptional()
  @IsEnum(['SAUDAVEL', 'ALERTA', 'CRITICO'])
  healthStatus?: 'SAUDAVEL' | 'ALERTA' | 'CRITICO'

  @IsOptional()
  @IsEnum(['BASICO', 'COMPLETO', 'PREMIUM'])
  plan?: 'BASICO' | 'COMPLETO' | 'PREMIUM'

  @IsOptional()
  @IsString()
  segment?: string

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
