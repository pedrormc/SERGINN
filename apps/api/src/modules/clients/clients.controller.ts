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
import { AuthUser, CurrentUser } from '../../common/decorators/current-user.decorator'
import { ClientsService } from './clients.service'
import { CreateClientDto } from './dto/create-client.dto'
import { UpdateClientDto } from './dto/update-client.dto'
import { ListClientsQuery } from './dto/list-clients.query'

@ApiTags('clients')
@ApiBearerAuth()
@Controller('clients')
export class ClientsController {
  constructor(private readonly clientsService: ClientsService) {}

  @Get()
  @ApiOperation({ summary: 'Lista clientes (ADMIN vê todos; CLIENT só o próprio)' })
  list(@Query() query: ListClientsQuery, @CurrentUser() user: AuthUser) {
    return this.clientsService.list(query, user)
  }

  @Post()
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Cria cliente (ADMIN)' })
  create(@Body() dto: CreateClientDto) {
    return this.clientsService.create(dto)
  }

  @Get(':id')
  @ApiOperation({ summary: 'Busca cliente por id' })
  getById(@Param('id', new ParseUUIDPipe()) id: string, @CurrentUser() user: AuthUser) {
    return this.clientsService.getById(id, user)
  }

  @Patch(':id')
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Atualiza cliente (ADMIN)' })
  update(@Param('id', new ParseUUIDPipe()) id: string, @Body() dto: UpdateClientDto) {
    return this.clientsService.update(id, dto)
  }

  @Delete(':id')
  @Roles('ADMIN')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Desativa cliente (soft delete)' })
  async remove(@Param('id', new ParseUUIDPipe()) id: string) {
    await this.clientsService.softDelete(id)
  }

  @Get(':id/summary')
  @ApiOperation({ summary: 'KPIs do cliente (totais payable/receivable, atrasados, saldo)' })
  getSummary(@Param('id', new ParseUUIDPipe()) id: string, @CurrentUser() user: AuthUser) {
    return this.clientsService.getSummary(id, user)
  }

  @Get(':id/health')
  @ApiOperation({ summary: 'Retorna saúde financeira do cliente' })
  getHealth(@Param('id', new ParseUUIDPipe()) id: string, @CurrentUser() user: AuthUser) {
    return this.clientsService.getHealth(id, user)
  }
}
