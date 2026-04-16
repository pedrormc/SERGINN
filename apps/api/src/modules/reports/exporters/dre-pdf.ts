import PDFDocument from 'pdfkit'
import { Readable } from 'stream'
import { Dre } from '../reports.service'

export function generateDrePdf(dre: Dre, clientLabel: string): Readable {
  const doc = new PDFDocument({ size: 'A4', margin: 50 })

  doc.fontSize(18).text('DRE Gerencial', { align: 'center' })
  doc.moveDown()
  doc.fontSize(12).text(`Cliente: ${clientLabel}`)
  doc.text(`Competência: ${dre.month}`)
  doc.moveDown()

  for (const section of dre.sections) {
    doc.fontSize(14).text(section.title, { underline: true })
    doc.moveDown(0.3)
    for (const row of section.rows) {
      const formatted = formatAmount(row.amount)
      const line = `${row.label.padEnd(38, ' ')} ${formatted}`
      if (row.isTotal) {
        doc.font('Helvetica-Bold').fontSize(12).text(line)
        doc.font('Helvetica')
      } else {
        doc.fontSize(12).text(line)
      }
    }
    doc.moveDown()
  }

  doc.end()
  return doc as unknown as Readable
}

function formatAmount(value: number): string {
  const formatted = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value)
  return formatted
}
