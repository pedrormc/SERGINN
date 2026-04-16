import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { DataSource, Repository } from 'typeorm'
import { BankStatement } from './bank-statement.entity'
import { ReconciliationMatch } from './reconciliation-match.entity'
import { BankAccount } from '../clients/bank-account.entity'
import { Transaction } from '../transactions/transaction.entity'
import { parseCsv, ParsedStatementRow } from './parsers/csv-parser'
import { parseOfx } from './parsers/ofx-parser'
import { AuthUser } from '../../common/decorators/current-user.decorator'

export interface ReconciliationSummary {
  totalStatements: number
  matched: number
  unmatched: number
  matchedPercent: number
  balanceBank: number
  balanceSystem: number
}

@Injectable()
export class ReconciliationService {
  constructor(
    @InjectRepository(BankStatement) private readonly statements: Repository<BankStatement>,
    @InjectRepository(ReconciliationMatch) private readonly matches: Repository<ReconciliationMatch>,
    @InjectRepository(BankAccount) private readonly accounts: Repository<BankAccount>,
    @InjectRepository(Transaction) private readonly transactions: Repository<Transaction>,
    private readonly dataSource: DataSource,
  ) {}

  async listStatements(clientId: string): Promise<BankStatement[]> {
    return this.statements.find({
      where: { clientId },
      order: { statementDate: 'DESC', createdAt: 'DESC' },
    })
  }

  async listUnmatched(clientId: string): Promise<{ bank: BankStatement[]; system: Transaction[] }> {
    const [bank, system] = await Promise.all([
      this.statements.find({
        where: { clientId, isMatched: false },
        order: { statementDate: 'DESC' },
      }),
      this.getUnmatchedTransactions(clientId),
    ])
    return { bank, system }
  }

  async importStatements(
    clientId: string,
    bankAccountId: string,
    file: { originalname: string; buffer: Buffer; mimetype: string } | undefined,
  ): Promise<{ imported: number }> {
    if (!file) throw new BadRequestException('Arquivo obrigatório')
    const account = await this.accounts.findOne({ where: { id: bankAccountId, clientId } })
    if (!account) {
      throw new NotFoundException('Conta bancária não encontrada para esse cliente')
    }

    const content = file.buffer.toString('utf-8')
    const isOfx = /ofx/i.test(file.originalname) || /OFXHEADER|<OFX>/i.test(content)
    let rows: ParsedStatementRow[]
    try {
      rows = isOfx ? parseOfx(content) : parseCsv(content)
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Erro ao processar arquivo'
      throw new BadRequestException(message)
    }
    if (rows.length === 0) {
      throw new BadRequestException('Arquivo vazio ou sem registros válidos')
    }

    const entities = rows.map((r) =>
      this.statements.create({
        clientId,
        bankAccountId,
        statementDate: r.statementDate,
        description: r.description,
        amount: r.amount,
        entryType: r.entryType,
        isMatched: false,
        matchId: null,
      }),
    )
    await this.statements.save(entities)
    return { imported: entities.length }
  }

  async createMatch(
    dto: { statementId: string; transactionId: string },
    user: AuthUser,
  ): Promise<ReconciliationMatch> {
    const [statement, transaction] = await Promise.all([
      this.statements.findOne({ where: { id: dto.statementId } }),
      this.transactions.findOne({ where: { id: dto.transactionId } }),
    ])
    if (!statement) throw new NotFoundException('Extrato não encontrado')
    if (!transaction) throw new NotFoundException('Lançamento não encontrado')
    if (statement.clientId !== transaction.clientId) {
      throw new BadRequestException('Extrato e lançamento pertencem a clientes diferentes')
    }
    if (statement.isMatched) {
      throw new BadRequestException('Extrato já conciliado')
    }

    return this.dataSource.transaction(async (manager) => {
      const match = manager.create(ReconciliationMatch, {
        bankStatementId: statement.id,
        transactionId: transaction.id,
        clientId: statement.clientId,
        matchedById: user.id,
        matchedAt: new Date(),
      })
      const savedMatch = await manager.save(match)
      statement.isMatched = true
      statement.matchId = savedMatch.id
      await manager.save(statement)
      return savedMatch
    })
  }

  async deleteMatch(id: string): Promise<void> {
    const match = await this.matches.findOne({ where: { id } })
    if (!match) throw new NotFoundException('Match não encontrado')
    await this.dataSource.transaction(async (manager) => {
      const statement = await manager.findOne(BankStatement, { where: { id: match.bankStatementId } })
      if (statement) {
        statement.isMatched = false
        statement.matchId = null
        await manager.save(statement)
      }
      await manager.remove(match)
    })
  }

  async summary(clientId: string): Promise<ReconciliationSummary> {
    const totals = await this.statements
      .createQueryBuilder('s')
      .select('COUNT(*)', 'count')
      .addSelect('COALESCE(SUM(CASE WHEN s.entry_type = :c THEN s.amount ELSE -s.amount END), 0)', 'balance')
      .where('s.client_id = :cid', { cid: clientId })
      .setParameter('c', 'CREDIT')
      .getRawOne<{ count: string; balance: string }>()

    const matchedCount = await this.statements.count({ where: { clientId, isMatched: true } })
    const totalStatements = Number(totals?.count ?? 0)
    const matched = matchedCount
    const unmatched = totalStatements - matched
    const matchedPercent = totalStatements === 0 ? 0 : Math.round((matched / totalStatements) * 100)

    const systemBalance = await this.transactions
      .createQueryBuilder('t')
      .select('COALESCE(SUM(CASE WHEN t.type = :r THEN t.amount ELSE -t.amount END), 0)', 'balance')
      .where('t.client_id = :cid', { cid: clientId })
      .andWhere('t.status = :paid', { paid: 'PAGO' })
      .setParameter('r', 'RECEIVABLE')
      .getRawOne<{ balance: string }>()

    return {
      totalStatements,
      matched,
      unmatched,
      matchedPercent,
      balanceBank: Number(totals?.balance ?? 0),
      balanceSystem: Number(systemBalance?.balance ?? 0),
    }
  }

  private async getUnmatchedTransactions(clientId: string): Promise<Transaction[]> {
    return this.transactions
      .createQueryBuilder('t')
      .leftJoin(ReconciliationMatch, 'm', 'm.transaction_id = t.id')
      .where('t.client_id = :cid', { cid: clientId })
      .andWhere('t.status = :paid', { paid: 'PAGO' })
      .andWhere('m.id IS NULL')
      .orderBy('t.due_date', 'DESC')
      .getMany()
  }
}
