import { EntryType } from '../bank-statement.entity'
import { ParsedStatementRow } from './csv-parser'

/**
 * Parser mínimo de OFX (SGML). Extrai cada bloco STMTTRN e lê:
 * - DTPOSTED (yyyymmdd[hhmmss...])
 * - TRNAMT   (valor com sinal)
 * - MEMO ou NAME (descrição)
 * - TRNTYPE  (CREDIT|DEBIT|outros)
 */
export function parseOfx(content: string): ParsedStatementRow[] {
  const blockRegex = /<STMTTRN>([\s\S]*?)<\/STMTTRN>/gi
  const rows: ParsedStatementRow[] = []
  let match: RegExpExecArray | null
  while ((match = blockRegex.exec(content)) !== null) {
    const block = match[1]
    const dtposted = extractTag(block, 'DTPOSTED')
    const trnamt = extractTag(block, 'TRNAMT')
    const memo = extractTag(block, 'MEMO') || extractTag(block, 'NAME') || ''
    const trntype = (extractTag(block, 'TRNTYPE') || '').toUpperCase()

    if (!dtposted || !trnamt) continue
    const statementDate = normalizeOfxDate(dtposted)
    if (!statementDate) continue
    const amount = Number(trnamt.replace(',', '.'))
    if (Number.isNaN(amount)) continue

    let entryType: EntryType
    if (trntype === 'CREDIT') entryType = 'CREDIT'
    else if (trntype === 'DEBIT') entryType = 'DEBIT'
    else entryType = amount >= 0 ? 'CREDIT' : 'DEBIT'

    rows.push({
      statementDate,
      description: memo.trim() || 'Lançamento OFX',
      amount: Math.abs(amount),
      entryType,
    })
  }
  return rows
}

function extractTag(block: string, tag: string): string | null {
  const withClose = new RegExp(`<${tag}>([^<\r\n]*)<\\/${tag}>`, 'i')
  const withCloseMatch = withClose.exec(block)
  if (withCloseMatch) return withCloseMatch[1].trim()
  const selfClose = new RegExp(`<${tag}>([^<\r\n]+)`, 'i')
  const selfMatch = selfClose.exec(block)
  if (selfMatch) return selfMatch[1].trim()
  return null
}

function normalizeOfxDate(raw: string): string | null {
  const m = /^(\d{4})(\d{2})(\d{2})/.exec(raw)
  if (!m) return null
  return `${m[1]}-${m[2]}-${m[3]}`
}
