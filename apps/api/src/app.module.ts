import { Module } from '@nestjs/common'
import { ConfigModule, ConfigService } from '@nestjs/config'
import { TypeOrmModule } from '@nestjs/typeorm'
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler'
import { APP_GUARD, APP_FILTER } from '@nestjs/core'
import { join } from 'path'

import configuration from './config/configuration'
import { envValidationSchema } from './config/validation'

import { AccessTokenGuard } from './common/guards/access-token.guard'
import { RolesGuard } from './common/guards/roles.guard'
import { HttpExceptionFilter } from './common/filters/http-exception.filter'

import { AuthModule } from './modules/auth/auth.module'
import { UsersModule } from './modules/users/users.module'
import { ClientsModule } from './modules/clients/clients.module'
import { TransactionsModule } from './modules/transactions/transactions.module'
import { TasksModule } from './modules/tasks/tasks.module'
import { ReconciliationModule } from './modules/reconciliation/reconciliation.module'
import { CashFlowModule } from './modules/cash-flow/cash-flow.module'
import { DocumentsModule } from './modules/documents/documents.module'
import { ReportsModule } from './modules/reports/reports.module'

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
      validationSchema: envValidationSchema,
    }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (cfg: ConfigService) => ({
        type: 'postgres',
        url: cfg.get<string>('database.url'),
        entities: [join(__dirname, 'modules', '**', '*.entity{.ts,.js}')],
        synchronize: cfg.get<string>('nodeEnv') !== 'production',
        logging: false,
      }),
    }),
    ThrottlerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (cfg: ConfigService) => [
        {
          ttl: cfg.get<number>('throttle.ttl') ?? 60000,
          limit: cfg.get<number>('throttle.limit') ?? 100,
        },
      ],
    }),
    AuthModule,
    UsersModule,
    ClientsModule,
    TransactionsModule,
    TasksModule,
    ReconciliationModule,
    CashFlowModule,
    DocumentsModule,
    ReportsModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_GUARD, useClass: AccessTokenGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
    { provide: APP_FILTER, useClass: HttpExceptionFilter },
  ],
})
export class AppModule {}
