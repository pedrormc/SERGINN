import { IsBoolean, IsEmail, IsEnum, IsOptional, IsString, IsUUID } from 'class-validator'

export class UpdateUserDto {
  @IsOptional()
  @IsEmail({}, { message: 'Email inválido' })
  email?: string

  @IsOptional()
  @IsString()
  @IsEnum(['ADMIN', 'CLIENT'])
  role?: 'ADMIN' | 'CLIENT'

  @IsOptional()
  @IsString()
  name?: string

  @IsOptional()
  @IsUUID('4')
  clientId?: string | null

  @IsOptional()
  @IsString()
  avatarUrl?: string | null

  @IsOptional()
  @IsBoolean()
  isActive?: boolean
}
