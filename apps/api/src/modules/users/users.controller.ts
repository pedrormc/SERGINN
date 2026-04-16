import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common'
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger'
import { Roles } from '../../common/decorators/roles.decorator'
import { UsersService } from './users.service'
import { CreateUserDto } from './dto/create-user.dto'
import { UpdateUserDto } from './dto/update-user.dto'
import { ListUsersQuery } from './dto/list-users.query'
import { AdminResetPasswordDto } from './dto/reset-password.dto'

@ApiTags('users')
@ApiBearerAuth()
@Roles('ADMIN')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @ApiOperation({ summary: 'Lista usuários (ADMIN)' })
  list(@Query() query: ListUsersQuery) {
    return this.usersService.list(query)
  }

  @Post()
  @ApiOperation({ summary: 'Cria novo usuário (ADMIN)' })
  create(@Body() dto: CreateUserDto) {
    return this.usersService.create(dto)
  }

  @Get(':id')
  @ApiOperation({ summary: 'Busca usuário por id (ADMIN)' })
  getById(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.usersService.getById(id)
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Atualiza usuário (ADMIN)' })
  update(@Param('id', new ParseUUIDPipe()) id: string, @Body() dto: UpdateUserDto) {
    return this.usersService.update(id, dto)
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Desativa usuário (soft delete)' })
  async remove(@Param('id', new ParseUUIDPipe()) id: string) {
    await this.usersService.softDelete(id)
  }

  @Post(':id/reset-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'ADMIN redefine senha de qualquer usuário' })
  async resetPassword(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: AdminResetPasswordDto,
  ) {
    await this.usersService.adminResetPassword(id, dto.newPassword)
    return { message: 'Senha redefinida com sucesso' }
  }
}
