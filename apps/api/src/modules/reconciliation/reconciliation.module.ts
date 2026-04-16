import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'
import { BankStatement } from './bank-statement.entity'
import { ReconciliationMatch } from './reconciliation-match.entity'
import { BankAccount } from '../clients/bank-account.entity'
import { Transaction } from '../transactions/transaction.entity'
import { ReconciliationController } from './reconciliation.controller'
import { ReconciliationService } from './reconciliation.service'

@Module({
  imports: [TypeOrmModule.forFeature([BankStatement, ReconciliationMatch, BankAccount, Transaction])],
  controllers: [ReconciliationController],
  providers: [ReconciliationService],
  exports: [ReconciliationService],
})
export class ReconciliationModule {}
