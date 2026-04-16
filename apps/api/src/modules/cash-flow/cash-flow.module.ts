import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'
import { Transaction } from '../transactions/transaction.entity'
import { CashFlowController } from './cash-flow.controller'
import { CashFlowService } from './cash-flow.service'

@Module({
  imports: [TypeOrmModule.forFeature([Transaction])],
  controllers: [CashFlowController],
  providers: [CashFlowService],
  exports: [CashFlowService],
})
export class CashFlowModule {}
