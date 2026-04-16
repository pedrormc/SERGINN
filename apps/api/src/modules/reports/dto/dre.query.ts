import { IsEnum, IsOptional, Matches } from 'class-validator'

export class DreQuery {
  @IsOptional()
  @Matches(/^\d{4}-\d{2}$/, { message: 'month deve estar no formato YYYY-MM' })
  month?: string
}

export class DreExportQuery extends DreQuery {
  @IsEnum(['pdf', 'xlsx'])
  format!: 'pdf' | 'xlsx'
}
