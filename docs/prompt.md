# Prompt — Claude Code: Finex BPO (Full-Stack)

---

## Contexto do projeto

Você vai construir o **Finex BPO**, um sistema SaaS de BPO (Business Process Outsourcing) Financeiro voltado para escritórios de consultoria financeira que gerenciam múltiplos clientes empresariais. O sistema tem dois perfis de acesso bem distintos:

- **Admin / Analista** — equipe interna do BPO: vê todos os clientes, opera rotinas financeiras, gerencia tarefas, conciliação, documentos e relatórios.
- **Cliente** — empresa atendida pelo BPO: acessa apenas seus próprios dados financeiros, aprova pagamentos e visualiza relatórios. Interface é o "Portal do Cliente".

O protótipo visual completo está no arquivo `reference/mockup.html` (incluído neste repositório). **A interface React deve replicar fielmente o visual deste mockup** — mesmas cores, fontes, layouts e componentes — apenas convertendo de HTML/JS puro para componentes React com dados reais vindos da API.

---

## Stack tecnológica

| Camada | Tecnologia |
|---|---|
| Frontend | React 18 + Vite + TypeScript |
| Estilo | Tailwind CSS v3 (configurado para refletir os tokens do mockup) |
| Gráficos | Chart.js via react-chartjs-2 |
| Roteamento | React Router v6 |
| Estado global | Zustand |
| HTTP client | Axios com interceptors |
| Backend | NestJS + TypeScript |
| ORM | TypeORM |
| Banco de dados | PostgreSQL |
| Autenticação | JWT (access token 15min + refresh token 7 dias) |
| Validação | class-validator + class-transformer |
| Documentação API | Swagger (OpenAPI) via @nestjs/swagger |
| Testes | Jest + Supertest (backend) · Vitest + Testing Library (frontend) |
| Containerização | Docker + Docker Compose |
| Variáveis de ambiente | dotenv + validation via Joi |

---

## Estrutura de repositório (monorepo)

```
finex-bpo/
├── .github/
│   └── workflows/
│       └── ci.yml                  # GitHub Actions: lint, test, build
├── apps/
│   ├── api/                        # Backend NestJS
│   │   ├── src/
│   │   │   ├── modules/
│   │   │   │   ├── auth/
│   │   │   │   ├── users/
│   │   │   │   ├── clients/
│   │   │   │   ├── transactions/
│   │   │   │   ├── tasks/
│   │   │   │   ├── reconciliation/
│   │   │   │   ├── cash-flow/
│   │   │   │   ├── documents/
│   │   │   │   └── reports/
│   │   │   ├── common/
│   │   │   │   ├── decorators/
│   │   │   │   ├── filters/
│   │   │   │   ├── guards/
│   │   │   │   ├── interceptors/
│   │   │   │   └── pipes/
│   │   │   ├── config/
│   │   │   ├── database/
│   │   │   │   ├── migrations/
│   │   │   │   └── seeds/
│   │   │   └── main.ts
│   │   ├── test/
│   │   ├── .env.example
│   │   ├── Dockerfile
│   │   ├── nest-cli.json
│   │   └── package.json
│   └── web/                        # Frontend React
│       ├── src/
│       │   ├── assets/
│       │   ├── components/
│       │   │   ├── ui/             # Primitivos reutilizáveis
│       │   │   │   ├── Badge.tsx
│       │   │   │   ├── Button.tsx
│       │   │   │   ├── Card.tsx
│       │   │   │   ├── Input.tsx
│       │   │   │   ├── MetricCard.tsx
│       │   │   │   ├── Modal.tsx
│       │   │   │   ├── Table.tsx
│       │   │   │   └── ...
│       │   │   ├── layout/
│       │   │   │   ├── Sidebar.tsx
│       │   │   │   ├── Topbar.tsx
│       │   │   │   └── AppLayout.tsx
│       │   │   └── charts/
│       │   │       ├── CashFlowChart.tsx
│       │   │       └── BarChart.tsx
│       │   ├── pages/
│       │   │   ├── auth/
│       │   │   │   ├── LoginPage.tsx
│       │   │   │   └── ForgotPasswordPage.tsx
│       │   │   ├── admin/          # Telas do perfil Admin/Analista
│       │   │   │   ├── DashboardPage.tsx
│       │   │   │   ├── ClientsPage.tsx
│       │   │   │   ├── TasksPage.tsx
│       │   │   │   ├── PayablesPage.tsx
│       │   │   │   ├── ReceivablesPage.tsx
│       │   │   │   ├── ReconciliationPage.tsx
│       │   │   │   ├── CashFlowPage.tsx
│       │   │   │   ├── ReportsPage.tsx
│       │   │   │   └── DocumentsPage.tsx
│       │   │   └── portal/         # Telas do perfil Cliente
│       │   │       └── PortalPage.tsx
│       │   ├── hooks/
│       │   ├── services/           # Chamadas à API
│       │   ├── store/              # Zustand stores
│       │   ├── types/
│       │   ├── utils/
│       │   ├── router/
│       │   │   └── index.tsx       # Rotas protegidas por role
│       │   └── main.tsx
│       ├── public/
│       ├── reference/
│       │   └── mockup.html         # Protótipo visual de referência (NÃO DELETAR)
│       ├── .env.example
│       ├── Dockerfile
│       ├── tailwind.config.ts
│       ├── vite.config.ts
│       └── package.json
├── docker-compose.yml
├── docker-compose.dev.yml
├── .env.example                    # Root env para Docker Compose
├── .gitignore
├── .eslintrc.js
├── .prettierrc
└── README.md
```

---

## Design Tokens — Tailwind

Configure o `tailwind.config.ts` para mapear exatamente os tokens visuais do mockup:

```typescript
// apps/web/tailwind.config.ts
export default {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        sidebar:    '#0d1117',
        'sidebar-hover':   '#1a2030',
        'sidebar-active':  '#1e2d3d',
        accent:     '#00b37e',
        'accent-dim': '#00b37e22',
        surface:    '#ffffff',
        background: '#f0f2f5',
        border:     '#e4e8ed',
        text: {
          primary:   '#0d1117',
          secondary: '#5a6478',
          muted:     '#8b95a7',
        },
        danger:  { DEFAULT: '#e53e3e', bg: '#fff5f5' },
        warning: { DEFAULT: '#d97706', bg: '#fffbeb' },
        success: { DEFAULT: '#059669', bg: '#ecfdf5' },
        info:    { DEFAULT: '#2563eb', bg: '#eff6ff' },
      },
      fontFamily: {
        sans: ['DM Sans', 'sans-serif'],
        mono: ['DM Mono', 'monospace'],
      },
      borderRadius: {
        card: '12px',
        input: '8px',
      },
    },
  },
};
```

---

## Backend — Módulos NestJS

### 1. Auth Module

**Endpoints:**
```
POST /auth/login          → retorna { accessToken, refreshToken, user }
POST /auth/refresh        → renova access token via refresh token (cookie httpOnly)
POST /auth/logout         → invalida refresh token
POST /auth/forgot-password
POST /auth/reset-password
```

**Implementação:**
- JWT Strategy com `PassportModule`
- `AccessTokenGuard` (guard padrão em todas as rotas protegidas via `APP_GUARD`)
- `RolesGuard` com decorator `@Roles('ADMIN' | 'CLIENT')`
- Refresh token armazenado como hash bcrypt na tabela `users.refresh_token_hash`
- Refresh token enviado em cookie httpOnly, Secure, SameSite=Strict
- Rate limiting no endpoint de login: 5 tentativas / 15 min por IP (usar `@nestjs/throttler`)
- Hash de senha: bcrypt com salt rounds 12

### 2. Users Module

**Entidade `User`:**
```typescript
@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ unique: true }) email: string;
  @Column() passwordHash: string;
  @Column({ nullable: true }) refreshTokenHash: string;
  @Column({ type: 'enum', enum: ['ADMIN', 'CLIENT'] }) role: UserRole;
  @Column() name: string;
  @Column({ nullable: true }) avatarUrl: string;
  @Column({ default: true }) isActive: boolean;
  @Column({ nullable: true }) clientId: string;   // FK → Client (se role=CLIENT)
  @CreateDateColumn() createdAt: Date;
  @UpdateDateColumn() updatedAt: Date;
}
```

**Endpoints (apenas ADMIN):**
```
GET    /users
POST   /users
GET    /users/:id
PATCH  /users/:id
DELETE /users/:id  (soft delete via isActive=false)
POST   /users/:id/reset-password
```

### 3. Clients Module

**Entidade `Client`:**
```typescript
@Entity('clients')
export class Client {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column() companyName: string;
  @Column({ unique: true }) cnpj: string;
  @Column() segment: string;
  @Column({ type: 'enum', enum: ['BASICO', 'COMPLETO', 'PREMIUM'] }) plan: PlanType;
  @Column({ type: 'decimal', precision: 10, scale: 2 }) mrr: number;
  @Column({ type: 'enum', enum: ['SAUDAVEL', 'ALERTA', 'CRITICO'], default: 'SAUDAVEL' }) healthStatus: string;
  @Column({ type: 'int', default: 100 }) healthScore: number;
  @Column({ nullable: true }) analystId: string;   // FK → User (analista responsável)
  @Column({ default: true }) isActive: boolean;
  @CreateDateColumn() createdAt: Date;
  @UpdateDateColumn() updatedAt: Date;
  
  @ManyToOne(() => User) analyst: User;
  @OneToMany(() => BankAccount, (ba) => ba.client) bankAccounts: BankAccount[];
  @OneToMany(() => Transaction, (t) => t.client) transactions: Transaction[];
}
```

**Endpoints:**
```
GET    /clients                  → ADMIN: todos | CLIENT: apenas o próprio
POST   /clients                  → ADMIN
GET    /clients/:id
PATCH  /clients/:id              → ADMIN
DELETE /clients/:id              → ADMIN (soft delete)
GET    /clients/:id/summary      → KPIs financeiros consolidados
GET    /clients/:id/health       → score e status de saúde
```

### 4. Transactions Module

Gerencia Contas a Pagar e Contas a Receber.

**Entidade `Transaction`:**
```typescript
@Entity('transactions')
export class Transaction {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ type: 'enum', enum: ['PAYABLE', 'RECEIVABLE'] }) type: TransactionType;
  @Column() description: string;
  @Column({ nullable: true }) counterparty: string;   // Fornecedor ou Cliente
  @Column({ type: 'decimal', precision: 12, scale: 2 }) amount: number;
  @Column({ type: 'date' }) dueDate: Date;
  @Column({ type: 'date', nullable: true }) paidAt: Date;
  @Column({ type: 'enum', enum: ['PENDENTE', 'AGUARDANDO_APROVACAO', 'APROVADO', 'PAGO', 'ATRASO', 'CANCELADO'], default: 'PENDENTE' }) status: TransactionStatus;
  @Column({ nullable: true }) category: string;
  @Column({ nullable: true }) costCenter: string;
  @Column({ nullable: true }) documentUrl: string;
  @Column({ nullable: true }) approvedById: string;
  @Column({ nullable: true }) approvedAt: Date;
  @Column() clientId: string;
  @CreateDateColumn() createdAt: Date;
  @UpdateDateColumn() updatedAt: Date;
  
  @ManyToOne(() => Client) client: Client;
  @ManyToOne(() => User, { nullable: true }) approvedBy: User;
}
```

**Endpoints:**
```
GET    /transactions              → filtros: type, clientId, status, dateRange, page, limit
POST   /transactions
GET    /transactions/:id
PATCH  /transactions/:id
DELETE /transactions/:id
PATCH  /transactions/:id/approve  → CLIENT ou ADMIN (muda status para APROVADO)
PATCH  /transactions/:id/reject
PATCH  /transactions/:id/pay      → ADMIN (muda status para PAGO, registra paidAt)
POST   /transactions/bulk-approve → array de ids
GET    /transactions/summary      → totais por status e período (para dashboard)
```

### 5. Tasks Module

**Entidade `Task`:**
```typescript
@Entity('tasks')
export class Task {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column() title: string;
  @Column({ type: 'enum', enum: ['CONCILIACAO', 'NF', 'RELATORIO', 'PAGAMENTO', 'FLUXO', 'COBRANCA', 'FOLHA', 'OUTRO'] }) taskType: string;
  @Column() clientId: string;
  @Column() assignedToId: string;
  @Column({ type: 'timestamp' }) dueAt: Date;
  @Column({ type: 'enum', enum: ['PENDENTE', 'EM_ANDAMENTO', 'REVISAO', 'CONCLUIDA', 'CANCELADA'], default: 'PENDENTE' }) status: string;
  @Column({ type: 'enum', enum: ['OK', 'RISCO', 'ATRASADO'], default: 'OK' }) slaStatus: string;
  @Column({ default: false }) isDone: boolean;
  @Column({ nullable: true }) notes: string;
  @CreateDateColumn() createdAt: Date;
  @UpdateDateColumn() updatedAt: Date;
  
  @ManyToOne(() => Client) client: Client;
  @ManyToOne(() => User) assignedTo: User;
}
```

**Endpoints:**
```
GET    /tasks          → filtros: status, slaStatus, clientId, assignedToId, date
POST   /tasks
GET    /tasks/:id
PATCH  /tasks/:id
DELETE /tasks/:id
PATCH  /tasks/:id/complete
GET    /tasks/summary  → contadores para dashboard
```

### 6. Reconciliation Module

**Entidade `BankStatement` e `ReconciliationMatch`:**
```typescript
@Entity('bank_statements')
export class BankStatement {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column() clientId: string;
  @Column() bankAccountId: string;
  @Column({ type: 'date' }) statementDate: Date;
  @Column() description: string;
  @Column({ type: 'decimal', precision: 12, scale: 2 }) amount: number;
  @Column({ type: 'enum', enum: ['CREDIT', 'DEBIT'] }) entryType: string;
  @Column({ default: false }) isMatched: boolean;
  @Column({ nullable: true }) matchId: string;
  @CreateDateColumn() createdAt: Date;
}

@Entity('reconciliation_matches')
export class ReconciliationMatch {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column() bankStatementId: string;
  @Column() transactionId: string;
  @Column() clientId: string;
  @Column() matchedById: string;
  @Column({ type: 'timestamp' }) matchedAt: Date;
}
```

**Endpoints:**
```
GET    /reconciliation/:clientId/statements   → extratos importados
GET    /reconciliation/:clientId/unmatched    → itens sem match (banco + sistema)
POST   /reconciliation/:clientId/import       → upload de arquivo OFX/CSV
POST   /reconciliation/match                  → { statementId, transactionId }
DELETE /reconciliation/match/:id              → desfazer vínculo
GET    /reconciliation/:clientId/summary      → % conciliado, saldos
```

### 7. Cash Flow Module

**Endpoints:**
```
GET /cash-flow/:clientId           → fluxo realizado + projetado
    query params: period=weekly|monthly, startDate, endDate
GET /cash-flow/:clientId/summary   → saldo atual, previsto 30 dias, entradas/saídas
GET /cash-flow/:clientId/projection → projeção forward 13 semanas
```

Lógica de projeção: agregar `transactions` com status `PENDENTE` ou `APROVADO` e `dueDate` futuro.

### 8. Documents Module

**Entidade `Document`:**
```typescript
@Entity('documents')
export class Document {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column() clientId: string;
  @Column() originalName: string;
  @Column() storagePath: string;
  @Column() mimeType: string;
  @Column({ type: 'int' }) sizeBytes: number;
  @Column({ type: 'enum', enum: ['NF_E', 'NFS_E', 'BOLETO', 'EXTRATO', 'CONTRATO', 'COMPROVANTE', 'OUTRO'] }) documentType: string;
  @Column({ type: 'enum', enum: ['PENDENTE', 'PROCESSADO', 'IMPORTADO', 'REJEITADO'], default: 'PENDENTE' }) processingStatus: string;
  @Column({ nullable: true }) uploadedById: string;
  @Column({ default: false }) isDeleted: boolean;
  @CreateDateColumn() createdAt: Date;
}
```

**Endpoints:**
```
GET    /documents              → filtros: clientId, documentType, processingStatus
POST   /documents/upload       → multipart/form-data (máx 10MB por arquivo)
GET    /documents/:id
GET    /documents/:id/download → stream do arquivo
PATCH  /documents/:id
DELETE /documents/:id          → soft delete
```

Armazenamento: local em `./uploads/` para desenvolvimento; preparado para substituição por S3 via interface de storage.

### 9. Reports Module

**Endpoints:**
```
GET /reports/dre/:clientId     → DRE gerencial por período
    query: month (YYYY-MM)
GET /reports/aging/:clientId   → aging list de inadimplência
GET /reports/health/:clientId  → score e histórico de saúde
GET /reports/dre/:clientId/export → PDF ou XLSX
    query: format=pdf|xlsx
```

---

## Segurança — Configurações obrigatórias

```typescript
// main.ts — aplicar tudo isso:

// 1. Helmet (headers de segurança HTTP)
app.use(helmet());

// 2. CORS (apenas origens configuradas via env)
app.enableCors({
  origin: process.env.ALLOWED_ORIGINS?.split(','),
  credentials: true,
  methods: ['GET', 'POST', 'PATCH', 'DELETE'],
});

// 3. Rate limiting global
app.useGlobalGuards(new ThrottlerGuard());
// config: 100 req / 60s por IP (padrão), 5 req / 900s para /auth/login

// 4. Validação global com class-validator
app.useGlobalPipes(new ValidationPipe({
  whitelist: true,         // strip campos não declarados no DTO
  forbidNonWhitelisted: true,
  transform: true,
  transformOptions: { enableImplicitConversion: true },
}));

// 5. Global exception filter (nunca vazar stack trace em produção)
app.useGlobalFilters(new HttpExceptionFilter());

// 6. Prefixo global da API
app.setGlobalPrefix('api/v1');

// 7. Swagger (apenas em !production)
if (process.env.NODE_ENV !== 'production') {
  const config = new DocumentBuilder()
    .setTitle('Finex BPO API')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  SwaggerModule.setup('api/docs', app, SwaggerModule.createDocument(app, config));
}

// 8. Cookie parser (para refresh token httpOnly)
app.use(cookieParser());

// 9. Compression
app.use(compression());
```

**Guards e controle de acesso:**
- `AccessTokenGuard` — aplicado globalmente via `APP_GUARD`; usar `@Public()` para rotas abertas
- `RolesGuard` — aplicado globalmente via `APP_GUARD`; decorator `@Roles(...roles)`
- `ClientResourceGuard` — garante que usuário com role CLIENT só acessa recursos do próprio `clientId`

**Regras de acesso por role:**

| Recurso | ADMIN | CLIENT |
|---|---|---|
| Todos os clientes | ✓ | ✗ (apenas o próprio) |
| Criar/editar clientes | ✓ | ✗ |
| Criar/editar usuários | ✓ | ✗ |
| Ver todas as tarefas | ✓ | ✗ |
| Aprovar pagamentos | ✓ | ✓ (apenas do próprio cliente) |
| Upload de documentos | ✓ | ✓ (apenas do próprio cliente) |
| Conciliação bancária | ✓ | ✗ |
| Ver próprio portal | ✗ | ✓ |

---

## Frontend React — Telas e roteamento

### Rotas

```typescript
// Públicas
/login
/esqueci-senha
/redefinir-senha/:token

// Admin / Analista (role: ADMIN)
/dashboard
/clientes
/clientes/:id
/tarefas
/financeiro/pagar
/financeiro/receber
/conciliacao
/fluxo-de-caixa
/relatorios
/documentos
/usuarios         → gestão de usuários (apenas ADMIN master)

// Portal do cliente (role: CLIENT)
/portal           → página única com todas as informações do cliente logado
```

### Autenticação no frontend

```typescript
// services/auth.service.ts
// - Login: POST /auth/login → salva accessToken no memory (Zustand), refreshToken no cookie httpOnly
// - Axios interceptor: em resposta 401, tenta POST /auth/refresh e retry da request original
// - Ao fechar a aba: accessToken é perdido (memória), refresh é mantido no cookie
// - Logout: DELETE /auth/logout + limpa Zustand store

// store/auth.store.ts (Zustand)
interface AuthStore {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  login: (credentials) => Promise<void>;
  logout: () => Promise<void>;
  refreshToken: () => Promise<void>;
}
```

### Componentes principais a converter do mockup

Converta cada seção do `reference/mockup.html` nos seguintes componentes React, mantendo **visual idêntico**:

**Layout:**
- `Sidebar.tsx` — navegação lateral escura com seções, badges de contagem e rodapé com usuário logado. Itens de menu diferem por role (ADMIN vê tudo; CLIENT só vê o portal).
- `Topbar.tsx` — título da página, seletor de cliente ativo (apenas ADMIN), botões de notificação e configurações.
- `AppLayout.tsx` — wrapper com `<Sidebar /> + <Topbar /> + <Outlet />`.

**UI Primitivos:**
- `MetricCard.tsx` — card com barra colorida no topo, label, valor principal, subtítulo e badge de variação.
- `DataTable.tsx` — tabela com header estilizado, linhas com hover e suporte a ações inline.
- `Badge.tsx` — variantes: green, red, yellow, blue, gray, teal.
- `Button.tsx` — variantes: primary, secondary, ghost, danger. Tamanhos: default, sm, xs.
- `Modal.tsx` — overlay com click-outside para fechar, animação de entrada.
- `ProgressBar.tsx` — barra de progresso colorida com percentual.
- `StatusDot.tsx` — ponto colorido de status (green, yellow, red, blue, gray).

**Páginas Admin:**
- `DashboardPage.tsx` — 4 MetricCards, lista de saúde dos clientes, tarefas urgentes, status de conciliação, feed de atividades.
- `ClientsPage.tsx` — grid de cards de clientes com score de saúde, barra de busca e filtros, botão de novo cliente (abre Modal).
- `TasksPage.tsx` — 4 MetricCards, tabs de filtro, checklist com SLA colorido e toggle de conclusão.
- `PayablesPage.tsx` — 4 MetricCards, tabela com checkbox para aprovação em lote, botões aprovar/rejeitar por linha.
- `ReceivablesPage.tsx` — tabela de aging com status e botão de cobrança.
- `ReconciliationPage.tsx` — layout de duas colunas (extrato bancário | lançamentos sistema), botão "Vincular" ativo quando um item de cada lado está selecionado.
- `CashFlowPage.tsx` — 4 MetricCards, gráfico Chart.js linha (realizado azul + projetado verde tracejado), tabelas de entradas e saídas previstas.
- `ReportsPage.tsx` — DRE gerencial em tabela com seções, botões PDF/Excel, 2 MetricCards de destaque.
- `DocumentsPage.tsx` — tabela de GED com filtros de tipo e cliente, botão de upload.

**Portal do Cliente:**
- `PortalPage.tsx` — header escuro com KPIs (saldo, vencendo hoje, a receber, resultado), seção de aprovações pendentes, gráfico de fluxo em barras, documentos recentes e relatórios disponíveis.

**Auth:**
- `LoginPage.tsx` — tela de login centralizada com logo Finex BPO, campos e-mail/senha, link "Esqueci a senha". Design: fundo escuro (#0d1117), card central com accent verde (#00b37e).
- `ForgotPasswordPage.tsx` — campo de e-mail e instrução de envio.

---

## Banco de dados — Seeds iniciais

Crie seeds que populem o banco com dados realistas para demonstração:

```typescript
// database/seeds/01-users.seed.ts
// Criar usuários:
// admin@finexbpo.com.br  → role: ADMIN  | senha: Admin@123
// ana@finexbpo.com.br    → role: ADMIN  | senha: Admin@123
// pedro@finexbpo.com.br  → role: ADMIN  | senha: Admin@123
// lucas@planatel.com.br  → role: CLIENT | clientId: <id da Planatel> | senha: Cliente@123

// database/seeds/02-clients.seed.ts
// 6 clientes: Planatel Ltda, TechMax Comércio, Visão Soluções, Construtech SP, Café Gourmet, Logística Rápida
// com os dados exatos do mockup (CNPJ, segmento, plano, MRR, score, analista)

// database/seeds/03-transactions.seed.ts
// ~30 transações distribuídas entre os clientes
// mix de PAYABLE e RECEIVABLE com status variados

// database/seeds/04-tasks.seed.ts
// ~10 tarefas com SLA variados conforme mockup

// database/seeds/05-bank-statements.seed.ts
// Extratos simulados para Planatel (Stone)
```

---

## Docker Compose

```yaml
# docker-compose.dev.yml
services:
  postgres:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: finex_bpo
      POSTGRES_USER: finex
      POSTGRES_PASSWORD: finex_dev_pass
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

  api:
    build:
      context: ./apps/api
      dockerfile: Dockerfile.dev
    environment:
      - NODE_ENV=development
      - DATABASE_URL=postgresql://finex:finex_dev_pass@postgres:5432/finex_bpo
    ports:
      - "3001:3001"
    volumes:
      - ./apps/api:/app
      - /app/node_modules
    depends_on:
      - postgres
    command: npm run start:dev

  web:
    build:
      context: ./apps/web
      dockerfile: Dockerfile.dev
    ports:
      - "5173:5173"
    volumes:
      - ./apps/web:/app
      - /app/node_modules
    environment:
      - VITE_API_URL=http://localhost:3001/api/v1
    command: npm run dev -- --host
```

---

## Variáveis de ambiente — API

```env
# apps/api/.env.example
NODE_ENV=development
PORT=3001

# Database
DATABASE_URL=postgresql://finex:finex_dev_pass@localhost:5432/finex_bpo

# JWT
JWT_ACCESS_SECRET=your-super-secret-access-key-min-32-chars
JWT_REFRESH_SECRET=your-super-secret-refresh-key-min-32-chars
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

# CORS
ALLOWED_ORIGINS=http://localhost:5173

# Uploads
UPLOAD_DEST=./uploads
MAX_FILE_SIZE_MB=10

# Rate limiting
THROTTLE_TTL=60000
THROTTLE_LIMIT=100
AUTH_THROTTLE_TTL=900000
AUTH_THROTTLE_LIMIT=5
```

---

## Variáveis de ambiente — Web

```env
# apps/web/.env.example
VITE_API_URL=http://localhost:3001/api/v1
VITE_APP_NAME=Finex BPO
```

---

## README.md — estrutura mínima

O README raiz deve conter:
1. Visão geral do projeto (1 parágrafo)
2. Pré-requisitos (Node 20+, Docker, pnpm)
3. Quick start com Docker (`docker-compose -f docker-compose.dev.yml up`)
4. Quick start sem Docker (passo a passo API + Web)
5. Credenciais dos seeds de demonstração
6. Descrição de cada role e seus acessos
7. Link para Swagger: `http://localhost:3001/api/docs`
8. Estrutura de pastas resumida
9. Como rodar os testes

---

## Convenções de código

- **Commits**: Conventional Commits (`feat:`, `fix:`, `chore:`, `docs:`, `refactor:`)
- **Branches**: `main` (produção) · `develop` · `feature/nome-feature` · `fix/nome-bug`
- **ESLint**: Airbnb base + regras NestJS
- **Prettier**: aspas simples, sem ponto e vírgula, trailing comma `all`
- **TypeScript**: `strict: true`, sem `any` explícito
- **Nomenclatura**:
  - Arquivos: `kebab-case.ts`
  - Classes/Interfaces: `PascalCase`
  - Funções/variáveis: `camelCase`
  - Constantes: `UPPER_SNAKE_CASE`
  - Tabelas do banco: `snake_case` (plural)
  - Colunas do banco: `snake_case`

---

## Ordem de execução sugerida

Execute nesta ordem para construir sem bloqueios:

1. Criar estrutura de repositório e configurar workspaces
2. Configurar Docker Compose + banco PostgreSQL
3. Inicializar projeto NestJS com todos os módulos (esqueleto)
4. Implementar entidades e migrations
5. Implementar Auth Module completo (login, JWT, guards)
6. Implementar Users Module
7. Implementar Clients Module
8. Implementar Transactions, Tasks, Documents, Reconciliation, CashFlow, Reports
9. Criar seeds de demonstração
10. Inicializar projeto React + Vite + Tailwind
11. Configurar Axios service + Auth store (Zustand)
12. Implementar componentes UI primitivos
13. Implementar Layout (Sidebar + Topbar) com roteamento por role
14. Implementar LoginPage e ForgotPasswordPage
15. Implementar cada página Admin (conectada à API real)
16. Implementar PortalPage (CLIENT)
17. Ajustar Docker Compose final
18. Escrever README completo

---

## Observação final

O arquivo `apps/web/reference/mockup.html` é a **fonte da verdade visual**. Todas as telas devem ser visualmente idênticas ao que está nesse arquivo — mesma hierarquia tipográfica, mesmas cores, mesmos espaçamentos, mesmos padrões de componente. A conversão para React não deve mudar nenhum aspecto visual perceptível ao usuário final.
