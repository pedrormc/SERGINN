import { EntryType } from '../bank-statement.entity'

export interface ParsedStatementRow {
  statementDate: string
  description: string
  amount: number
  entryType: EntryType
}

/**
 * Parser minimalista de CSV pra extratos.
 * Colunas esperadas (case-insensitive): date, description, amount, type
 * Separador: ','. Campos podem estar entre aspas duplas.
 */
export function parseCsv(content: string): ParsedStatementRow[] {
  const lines = content
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0)
  if (lines.length === 0) return []

  const header = splitCsvLine(lines[0]).map((h) => h.trim().toLowerCase())
  const dateIdx = header.indexOf('date')
  const descIdx = header.indexOf('description')
  const amountIdx = header.indexOf('amount')
  const typeIdx = header.indexOf('type')

  if (dateIdx < 0 || descIdx < 0 || amountIdx < 0) {
    throw new Error('CSV inválido: colunas obrigatórias date, description, amount ausentes')
  }

  const rows: ParsedStatementRow[] = []
  for (let i = 1; i < lines.length; i++) {
    const cols = splitCsvLine(lines[i])
    if (cols.length < header.length) continue

    const rawDate = cols[dateIdx].trim()
    const description = cols[descIdx].trim()
    const rawAmount = cols[amountIdx].trim()
    const rawType = typeIdx >= 0 ? cols[typeIdx].trim().toUpperCase() : ''

    const statementDate = normalizeDate(rawDate)
    if (!statementDate) continue

    const parsedAmount = Number(rawAmount.replace(/\./g, '').replace(',', '.'))
    if (Number.isNaN(parsedAmount)) continue

    let entryType: EntryType
    if (rawType === 'CREDIT' || rawType === 'DEBIT') {
      entryType = rawType
    } else {
      entryType = parsedAmount >= 0 ? 'CREDIT' : 'DEBIT'
    }

    rows.push({
      statementDate,
      description,
      amount: Math.abs(parsedAmount),
      entryType,
    })
  }
  return rows
}

function splitCsvLine(line: string): string[] {
  const out: string[] = []
  let current = ''
  let inQuotes = false
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"'
        i++
      } else {
        inQuotes = !inQuotes
      }
    } else if (ch === ',' && !inQuotes) {
      out.push(current)
      current = ''
    } else {
      current += ch
    }
  }
  out.push(current)
  return out
}

function normalizeDate(raw: string): string | null {
  // Aceita YYYY-MM-DD ou DD/MM/YYYY
  const iso = /^\d{4}-\d{2}-\d{2}$/
  if (iso.test(raw)) return raw
  const br = /^(\d{2})\/(\d{2})\/(\d{4})$/
  const match = br.exec(raw)
  if (match) {
    return `${match[3]}-${match[2]}-${match[1]}`
  }
  return null
}
