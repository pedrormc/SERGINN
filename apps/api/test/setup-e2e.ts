import { INestApplication, ValidationPipe } from '@nestjs/common'
import { Test } from '@nestjs/testing'
import { DataSource } from 'typeorm'
import helmet from 'helmet'
import cookieParser from 'cookie-parser'
import compression from 'compression'
import { AppModule } from '../src/app.module'
import { HttpExceptionFilter } from '../src/common/filters/http-exception.filter'

export interface TestAppSetup {
  app: INestApplication
  dataSource: DataSource
}

export async function createTestApp(): Promise<TestAppSetup> {
  const moduleFixture = await Test.createTestingModule({
    imports: [AppModule],
  }).compile()

  const app = moduleFixture.createNestApplication()

  app.use(helmet())
  app.use(cookieParser())
  app.use(compression())
  app.enableCors({
    origin: ['http://localhost:5173'],
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
  })
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  )
  app.useGlobalFilters(new HttpExceptionFilter())
  app.setGlobalPrefix('api/v1')

  await app.init()

  const dataSource = app.get(DataSource)
  return { app, dataSource }
}

const TABLES_IN_ORDER = [
  'reconciliation_matches',
  'bank_statements',
  'documents',
  'transactions',
  'tasks',
  'bank_accounts',
  'clients',
  'users',
]

export async function cleanDatabase(ds: DataSource): Promise<void> {
  const quoted = TABLES_IN_ORDER.map((t) => `"${t}"`).join(', ')
  await ds.query(`TRUNCATE ${quoted} RESTART IDENTITY CASCADE`)
}
