import * as ExcelJS from 'exceljs'
import { Dre } from '../reports.service'

export async function generateDreXlsx(dre: Dre, clientLabel: string): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook()
  const sheet = workbook.addWorksheet('DRE')

  sheet.columns = [
    { header: 'Descrição', key: 'label', width: 40 },
    { header: 'Valor (R$)', key: 'amount', width: 18 },
  ]

  sheet.addRow({ label: `Cliente: ${clientLabel}` })
  sheet.addRow({ label: `Competência: ${dre.month}` })
  sheet.addRow({})

  for (const section of dre.sections) {
    const headerRow = sheet.addRow({ label: section.title })
    headerRow.font = { bold: true }
    for (const row of section.rows) {
      const r = sheet.addRow({ label: row.label, amount: row.amount })
      if (row.isTotal) r.font = { bold: true }
    }
    sheet.addRow({})
  }

  const arrayBuffer = await workbook.xlsx.writeBuffer()
  return Buffer.from(arrayBuffer as ArrayBuffer)
}
