import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common'
import { FileInterceptor } from '@nestjs/platform-express'
import { ApiBearerAuth, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger'
import { Roles } from '../../common/decorators/roles.decorator'
import { AuthUser, CurrentUser } from '../../common/decorators/current-user.decorator'
import { ReconciliationService } from './reconciliation.service'
import { CreateMatchDto } from './dto/create-match.dto'

@ApiTags('reconciliation')
@ApiBearerAuth()
@Roles('ADMIN')
@Controller('reconciliation')
export class ReconciliationController {
  constructor(private readonly service: ReconciliationService) {}

  @Get(':clientId/statements')
  @ApiOperation({ summary: 'Lista extratos do cliente' })
  listStatements(@Param('clientId', new ParseUUIDPipe()) clientId: string) {
    return this.service.listStatements(clientId)
  }

  @Get(':clientId/unmatched')
  @ApiOperation({ summary: 'Lista extratos e lançamentos não conciliados' })
  listUnmatched(@Param('clientId', new ParseUUIDPipe()) clientId: string) {
    return this.service.listUnmatched(clientId)
  }

  @Post(':clientId/import')
  @HttpCode(HttpStatus.CREATED)
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Importa extrato OFX/CSV' })
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: 10 * 1024 * 1024 },
    }),
  )
  importStatements(
    @Param('clientId', new ParseUUIDPipe()) clientId: string,
    @UploadedFile() file: Express.Multer.File | undefined,
    @Body('bankAccountId', new ParseUUIDPipe()) bankAccountId: string,
  ) {
    return this.service.importStatements(clientId, bankAccountId, file)
  }

  @Post('match')
  @ApiOperation({ summary: 'Cria match manual entre extrato e lançamento' })
  createMatch(@Body() dto: CreateMatchDto, @CurrentUser() user: AuthUser) {
    return this.service.createMatch(dto, user)
  }

  @Delete('match/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Remove match e volta extrato para não conciliado' })
  async deleteMatch(@Param('id', new ParseUUIDPipe()) id: string) {
    await this.service.deleteMatch(id)
  }

  @Get(':clientId/summary')
  @ApiOperation({ summary: 'Resumo de conciliação' })
  summary(@Param('clientId', new ParseUUIDPipe()) clientId: string) {
    return this.service.summary(clientId)
  }
}
