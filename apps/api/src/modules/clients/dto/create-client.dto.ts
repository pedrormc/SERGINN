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

export class CreateClientDto {
  @IsString()
  companyName!: string

  @IsString()
  cnpj!: string

  @IsString()
  segment!: string

  @IsEnum(['BASICO', 'COMPLETO', 'PREMIUM'])
  plan!: 'BASICO' | 'COMPLETO' | 'PREMIUM'

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  mrr!: number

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
  analystId?: string

  @IsOptional()
  @IsBoolean()
  isActive?: boolean
}
