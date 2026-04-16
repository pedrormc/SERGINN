import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  Min,
} from 'class-validator'

export class UpdateClientDto {
  @IsOptional()
  @IsString()
  companyName?: string

  @IsOptional()
  @IsString()
  cnpj?: string

  @IsOptional()
  @IsString()
  segment?: string

  @IsOptional()
  @IsEnum(['BASICO', 'COMPLETO', 'PREMIUM'])
  plan?: 'BASICO' | 'COMPLETO' | 'PREMIUM'

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  mrr?: number

  @IsOptional()
  @IsEnum(['SAUDAVEL', 'ALERTA', 'CRITICO'])
  healthStatus?: 'SAUDAVEL' | 'ALERTA' | 'CRITICO'

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(100)
  healthScore?: number

  @IsOptional()
  @IsUUID('4')
  analystId?: string | null

  @IsOptional()
  @IsBoolean()
  isActive?: boolean
}
