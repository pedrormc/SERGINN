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
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger'
import { AuthUser, CurrentUser } from '../../common/decorators/current-user.decorator'
import { TransactionsService } from './transactions.service'
import { CreateTransactionDto } from './dto/create-transaction.dto'
import { UpdateTransactionDto } from './dto/update-transaction.dto'
import { ListTransactionsQuery } from './dto/list-transactions.query'
import { BulkApproveDto } from './dto/bulk-approve.dto'

@ApiTags('transactions')
@ApiBearerAuth()
@Controller('transactions')
export class TransactionsController {
  constructor(private readonly service: TransactionsService) {}

  @Get()
  @ApiOperation({ summary: 'Lista lançamentos (CLIENT só vê os próprios)' })
  list(@Query() query: ListTransactionsQuery, @CurrentUser() user: AuthUser) {
    return this.service.list(query, user)
  }

  @Post()
  @ApiOperation({ summary: 'Cria lançamento' })
  create(@Body() dto: CreateTransactionDto, @CurrentUser() user: AuthUser) {
    return this.service.create(dto, user)
  }

  @Get('summary')
  @ApiQuery({ name: 'clientId', required: false })
  @ApiOperation({ summary: 'Resumo por status' })
  summary(@Query('clientId') clientId: string | undefined, @CurrentUser() user: AuthUser) {
    return this.service.summary(clientId, user)
  }

  @Post('bulk-approve')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Aprova em lote' })
  bulkApprove(@Body() dto: BulkApproveDto, @CurrentUser() user: AuthUser) {
    return this.service.bulkApprove(dto.ids, user)
  }

  @Get(':id')
  @ApiOperation({ summary: 'Busca lançamento' })
  getById(@Param('id', new ParseUUIDPipe()) id: string, @CurrentUser() user: AuthUser) {
    return this.service.getById(id, user)
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Atualiza lançamento' })
  update(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateTransactionDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.service.update(id, dto, user)
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Exclui lançamento' })
  async remove(@Param('id', new ParseUUIDPipe()) id: string, @CurrentUser() user: AuthUser) {
    await this.service.remove(id, user)
  }

  @Patch(':id/approve')
  @ApiOperation({ summary: 'Aprova lançamento' })
  approve(@Param('id', new ParseUUIDPipe()) id: string, @CurrentUser() user: AuthUser) {
    return this.service.approve(id, user)
  }

  @Patch(':id/reject')
  @ApiOperation({ summary: 'Rejeita lançamento' })
  reject(@Param('id', new ParseUUIDPipe()) id: string, @CurrentUser() user: AuthUser) {
    return this.service.reject(id, user)
  }

  @Patch(':id/pay')
  @ApiOperation({ summary: 'Marca como PAGO (ADMIN)' })
  pay(@Param('id', new ParseUUIDPipe()) id: string, @CurrentUser() user: AuthUser) {
    return this.service.pay(id, user)
  }
}
