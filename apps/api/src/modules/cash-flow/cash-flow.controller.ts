import { Controller, Get, Param, ParseUUIDPipe, Query } from '@nestjs/common'
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger'
import { AuthUser, CurrentUser } from '../../common/decorators/current-user.decorator'
import { CashFlowService } from './cash-flow.service'
import { CashFlowQuery } from './dto/cash-flow.query'

@ApiTags('cash-flow')
@ApiBearerAuth()
@Controller('cash-flow')
export class CashFlowController {
  constructor(private readonly service: CashFlowService) {}

  @Get(':clientId')
  @ApiOperation({ summary: 'Série temporal de fluxo de caixa (weekly/monthly)' })
  getSeries(
    @Param('clientId', new ParseUUIDPipe()) clientId: string,
    @Query() query: CashFlowQuery,
    @CurrentUser() user: AuthUser,
  ) {
    return this.service.getSeries(clientId, query, user)
  }

  @Get(':clientId/summary')
  @ApiOperation({ summary: 'Resumo de fluxo de caixa' })
  getSummary(@Param('clientId', new ParseUUIDPipe()) clientId: string, @CurrentUser() user: AuthUser) {
    return this.service.getSummary(clientId, user)
  }

  @Get(':clientId/projection')
  @ApiOperation({ summary: 'Projeção de fluxo de caixa em 13 semanas' })
  getProjection(
    @Param('clientId', new ParseUUIDPipe()) clientId: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.service.getProjection(clientId, user)
  }
}
