import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'
import { Client } from './client.entity'
import { BankAccount } from './bank-account.entity'
import { Transaction } from '../transactions/transaction.entity'
import { ClientsController } from './clients.controller'
import { ClientsService } from './clients.service'

@Module({
  imports: [TypeOrmModule.forFeature([Client, BankAccount, Transaction])],
  controllers: [ClientsController],
  providers: [ClientsService],
  exports: [ClientsService, TypeOrmModule],
})
export class ClientsModule {}
