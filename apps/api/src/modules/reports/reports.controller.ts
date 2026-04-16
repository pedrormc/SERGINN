import { Controller, Get, Param, ParseUUIDPipe, Query, Res, StreamableFile } from '@nestjs/common'
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger'
import { Response } from 'express'
import { InjectRepository } from '@nestjs/typeorm'
import { Repository } from 'typeorm'
import { Roles } from '../../common/decorators/roles.decorator'
import { ReportsService } from './reports.service'
import { DreExportQuery, DreQuery } from './dto/dre.query'
import { generateDrePdf } from './exporters/dre-pdf'
import { generateDreXlsx } from './exporters/dre-xlsx'
import { Client } from '../clients/client.entity'

@ApiTags('reports')
@ApiBearerAuth()
@Roles('ADMIN')
@Controller('reports')
export class ReportsController {
  constructor(
    private readonly service: ReportsService,
    @InjectRepository(Client) private readonly clients: Repository<Client>,
  ) {}

  @Get('dre/:clientId')
  @ApiOperation({ summary: 'DRE gerencial' })
  getDre(@Param('clientId', new ParseUUIDPipe()) clientId: string, @Query() query: DreQuery) {
    return this.service.getDre(clientId, query.month)
  }

  @Get('aging/:clientId')
  @ApiOperation({ summary: 'Relatório de aging (recebíveis em atraso)' })
  getAging(@Param('clientId', new ParseUUIDPipe()) clientId: string) {
    return this.service.getAging(clientId)
  }

  @Get('health/:clientId')
  @ApiOperation({ summary: 'Saúde financeira do cliente' })
  getHealth(@Param('clientId', new ParseUUIDPipe()) clientId: string) {
    return this.service.getHealth(clientId)
  }

  @Get('dre/:clientId/export')
  @ApiOperation({ summary: 'Exporta DRE em PDF ou XLSX' })
  async exportDre(
    @Param('clientId', new ParseUUIDPipe()) clientId: string,
    @Query() query: DreExportQuery,
    @Res({ passthrough: true }) res: Response,
  ): Promise<StreamableFile> {
    const [dre, client] = await Promise.all([
      this.service.getDre(clientId, query.month),
      this.clients.findOne({ where: { id: clientId } }),
    ])
    const label = client?.companyName ?? clientId
    const baseName = `dre-${label.replace(/[^a-zA-Z0-9]/g, '_')}-${dre.month}`

    if (query.format === 'pdf') {
      const stream = generateDrePdf(dre, label)
      res.setHeader('Content-Type', 'application/pdf')
      res.setHeader('Content-Disposition', `attachment; filename="${baseName}.pdf"`)
      return new StreamableFile(stream)
    }

    const buffer = await generateDreXlsx(dre, label)
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    )
    res.setHeader('Content-Disposition', `attachment; filename="${baseName}.xlsx"`)
    return new StreamableFile(buffer)
  }
}
