import { IsBoolean, IsEmail, IsEnum, IsOptional, IsString, IsUUID, MinLength } from 'class-validator'

export class CreateUserDto {
  @IsEmail({}, { message: 'Email inválido' })
  email!: string

  @IsString()
  @MinLength(8, { message: 'Senha deve ter no mínimo 8 caracteres' })
  password!: string

  @IsString()
  @MinLength(1)
  name!: string

  @IsEnum(['ADMIN', 'CLIENT'], { message: 'Role deve ser ADMIN ou CLIENT' })
  role!: 'ADMIN' | 'CLIENT'

  @IsOptional()
  @IsUUID('4')
  clientId?: string

  @IsOptional()
  @IsString()
  avatarUrl?: string

  @IsOptional()
  @IsBoolean()
  isActive?: boolean
}
