# Prompt — Bateria de testes Finex BPO

Cole isso no Claude Desktop. Execute tudo sem envolver o usuário, a não ser no fim pra autorizar o push.

---

# Missão

Executar uma bateria **extensiva** de testes automatizados no monorepo **Finex BPO** (`pedrormc/SERGINN` no GitHub), corrigir qualquer teste/código que falhar, gerar relatório de cobertura e fazer commit + push no branch `main`.

A VPS onde o projeto foi criado só tem 2GB RAM e quebrou por OOM ao rodar tudo em paralelo. Você tá rodando no Desktop com muito mais memória — aproveita, roda em paralelo onde fizer sentido, mas ainda serializa jest pra não subir N workers desnecessários.

---

# Contexto rápido

**Finex BPO** é um SaaS de BPO Financeiro. Monorepo pnpm workspaces:

- `apps/api` — NestJS 10 + TypeORM + PostgreSQL 15 + JWT (access 15m + refresh 7d cookie httpOnly)
- `apps/web` — React 18 + Vite 6 + TypeScript strict + Tailwind v3 + Zustand + React Router v6 + Chart.js

Duas roles: **ADMIN** (equipe BPO) e **CLIENT** (empresa atendida, Portal).

Módulos backend: auth, users, clients (+bank-accounts), transactions (com bulk-approve, approve/reject/pay, summary), tasks, reconciliation (OFX/CSV import, match/unmatch), cash-flow (realizado + projeção 13 semanas), documents (upload 10MB, storage S3-ready), reports (DRE, aging, health, export PDF/XLSX).

Páginas frontend: Login, Forgot, Reset, Dashboard, Clients, ClientDetail, Tasks, Payables, Receivables, Reconciliation, CashFlow, Reports, Documents, Users, Portal.

Spec original completo em `docs/prompt.md` do repo. Ref visual em `apps/web/reference/mockup.html`.

---

# Setup inicial

```bash
# 1. Clone
git clone https://github.com/pedrormc/SERGINN.git finex-bpo
cd finex-bpo

# 2. Ambiente
# Requisitos: Node 20+, pnpm 9+, Docker + Docker Compose
node -v       # >= 20
pnpm -v       # >= 9
docker --version
docker compose version

# 3. Install deps
pnpm install

# 4. Postgres de testes (porta 5433 pra não conflitar com dev)
docker run -d --name finex-pg-test \
  -e POSTGRES_DB=finex_test \
  -e POSTGRES_USER=finex \
  -e POSTGRES_PASSWORD=finex_test_pass \
  -p 5433:5432 \
  postgres:15-alpine

# Aguarda readiness
until docker exec finex-pg-test pg_isready -U finex -d finex_test; do sleep 1; done
```

Arquivo `.env.test` **já existe** em `apps/api/test/.env.test` apontando pra porta 5433. Não precisa criar.

---

# Estado atual dos testes

## Backend unit (`apps/api`) — já existem e PASSAM

5 suites, 31 testes:

- `src/modules/auth/auth.service.spec.ts`
- `src/common/filters/http-exception.filter.spec.ts`
- `src/common/guards/roles.guard.spec.ts`
- `src/common/guards/client-resource.guard.spec.ts`
- `src/common/guards/access-token.guard.spec.ts`

Verifica com: `cd apps/api && pnpm test -- --runInBand`

## Backend e2e (`apps/api/test`) — **FALTA CRIAR**

Infra existe (`setup-e2e.ts`, `factories.ts`, `auth-helper.ts`, `jest-env.ts`, `jest-e2e.json`, `.env.test`). Leia esses arquivos pra entender helpers disponíveis antes de escrever os suites.

Comando: `cd apps/api && pnpm test:e2e`

## Frontend (`apps/web`) — 129/134 passam

1 suite falha (ProgressBar — 5 testes) por seletor CSS errado. **Primeira coisa a corrigir.**

Outros arquivos criados que **passam**: Badge, Button, Card, Input, MetricCard, Modal, DataTable, StatusDot, auth.store, cn, format, api (interceptor 401→refresh).

Comando: `cd apps/web && pnpm test`

---

# Tarefa 1 — Corrigir ProgressBar test (5 failing)

Arquivo: `apps/web/src/components/ui/ProgressBar.test.tsx`

Problema: o teste usa `container.querySelector('div > div > div')` mas o elemento com `style.width` inline é o terceiro nível — em alguns casos o jsdom/React render faz o selector retornar um elemento sem inline style.

Solução: trocar pra buscar pelo `[style*="width"]` (mais robusto). Substitua o arquivo inteiro por:

```tsx
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { ProgressBar } from './ProgressBar'

function getFill(container: HTMLElement): HTMLElement {
  const el = container.querySelector('[style*="width"]')
  if (!el) throw new Error('fill element not found')
  return el as HTMLElement
}

describe('ProgressBar', () => {
  it('valor 50 com max 100 aplica width: 50%', () => {
    const { container } = render(<ProgressBar value={50} max={100} />)
    expect(getFill(container).style.width).toBe('50%')
  })

  it('valor 150 clamp em 100%', () => {
    const { container } = render(<ProgressBar value={150} max={100} />)
    expect(getFill(container).style.width).toBe('100%')
  })

  it('valor -10 clamp em 0%', () => {
    const { container } = render(<ProgressBar value={-10} max={100} />)
    expect(getFill(container).style.width).toBe('0%')
  })

  it('showLabel renderiza "50%" para 50/100', () => {
    render(<ProgressBar value={50} max={100} showLabel />)
    expect(screen.getByText('50%')).toBeInTheDocument()
  })

  it('não renderiza label quando showLabel=false', () => {
    render(<ProgressBar value={50} max={100} />)
    expect(screen.queryByText('50%')).toBeNull()
  })

  it('cor customizada via prop color', () => {
    const { container } = render(<ProgressBar value={50} color="#ff00aa" />)
    const style = getFill(container).getAttribute('style') ?? ''
    expect(style).toMatch(/#ff00aa|rgb\(255,\s*0,\s*170\)/i)
  })

  it('max customizado: valor 5 max 10 → 50%', () => {
    const { container } = render(<ProgressBar value={5} max={10} />)
    expect(getFill(container).style.width).toBe('50%')
  })

  it('arredonda corretamente o label', () => {
    render(<ProgressBar value={33.7} max={100} showLabel />)
    expect(screen.getByText('34%')).toBeInTheDocument()
  })
})
```

Depois rode `pnpm --filter @finex/web test` — deve passar tudo.

---

# Tarefa 2 — Criar suites backend e2e (8 arquivos)

Pasta: `apps/api/test/`

Use os helpers existentes (`setup-e2e.ts` expõe `createTestApp()` e `cleanDatabase()`; `factories.ts` cria entities; `auth-helper.ts` tem `loginAs()`). Leia-os primeiro.

Padrão de cada arquivo:

```ts
import { INestApplication } from '@nestjs/common'
import { DataSource } from 'typeorm'
import request from 'supertest'
import { createTestApp, cleanDatabase } from './setup-e2e'

describe('AuthController (e2e)', () => {
  let app: INestApplication
  let dataSource: DataSource

  beforeAll(async () => {
    const setup = await createTestApp()
    app = setup.app
    dataSource = setup.dataSource
  })

  afterAll(async () => {
    await app.close()
  })

  beforeEach(async () => {
    await cleanDatabase(dataSource)
  })

  // ... tests
})
```

### Arquivos a criar

**`app.e2e-spec.ts`** — health + headers:
- GET `/api/v1/clients` sem token → 401
- Helmet: header `x-content-type-options: nosniff`
- CORS pré-flight: `Access-Control-Allow-Origin` com `http://localhost:5173`

**`auth.e2e-spec.ts`**:
- POST /auth/login com user válido → 200, body `{ accessToken, user: { id, email, name, role, clientId } }`, cookie `finex_refresh` httpOnly
- POST /auth/login senha errada → 401
- POST /auth/login user inativo → 401
- POST /auth/login DTO inválido (sem email) → 400
- POST /auth/refresh sem cookie → 401
- POST /auth/refresh com cookie válido → 200 novo accessToken
- POST /auth/refresh após logout → 401
- POST /auth/logout com Bearer → 204; refresh seguinte → 401
- POST /auth/forgot-password → 200 mensagem neutra
- Normalização email lowercase

**`users.e2e-spec.ts`** (ADMIN only):
- Sem token → 401
- CLIENT → 403
- ADMIN: CRUD completo + soft delete via isActive=false
- Email duplicado → 409
- Soft-delete, tentar login depois → 401

**`clients.e2e-spec.ts`** (RBAC crítico):
- Sem token → 401
- ADMIN vê todos
- CLIENT (vinculado a um dos clientes) GET /clients → retorna só o dele
- CLIENT GET /clients/:outroId → 403
- CLIENT GET /clients/:proprioId → 200
- CLIENT POST /clients → 403
- ADMIN DELETE → isActive=false
- GET /clients/:id/summary shape `{ totalPayable, totalReceivable, overduePayable, overdueReceivable, balance }`

**`transactions.e2e-spec.ts`** (o mais extensivo):
- GET com filtros type/clientId/status/dateRange/page/limit
- CLIENT: filtro clientId ignorado, força próprio
- POST cria
- PATCH /approve ADMIN → APROVADO + approvedById + approvedAt
- PATCH /approve CLIENT outro cliente → 403
- PATCH /reject → CANCELADO
- PATCH /pay ADMIN → PAGO + paidAt
- PATCH /pay CLIENT → 403
- POST /bulk-approve → `{ updated: 3 }`
- GET /summary retorna por status `{ count, amount }`

**`tasks.e2e-spec.ts`**:
- CRUD
- PATCH /complete → CONCLUIDA + isDone=true
- GET /summary retorna contadores

**`reconciliation.e2e-spec.ts`** (ADMIN only):
- CLIENT → 403
- GET /:clientId/unmatched retorna `{ bank, system }`
- POST /match statement+transaction válidos → 201, statement.isMatched=true
- POST /match statement já conciliado → erro
- POST /match transaction de outro cliente → erro
- DELETE /match/:id → reverte isMatched=false

**`cash-flow.e2e-spec.ts`**:
- GET /:clientId retorna `{ labels, realized: {inflow, outflow}, projected: {inflow, outflow} }`
- GET /:clientId/summary retorna `{ currentBalance, forecast30d, inflow30d, outflow30d, deltaVsLastMonth }`
- CLIENT com clientId alheio → 403

**`documents.e2e-spec.ts`**:
- POST /upload multipart (`.attach('file', Buffer.from('fake'), 'test.pdf')`) → 201
- GET /:id/download → 200, Content-Type + attachment header
- DELETE → isDeleted=true
- CLIENT upload outro clientId → 403

Se **algum bug aparecer no service durante o teste**, corrige o service (não relaxa o teste). Documente a correção no relatório final.

---

# Tarefa 3 — Completar tests frontend

Pasta: `apps/web/src/`

Use `@testing-library/react` + `@testing-library/user-event` + `axios-mock-adapter` (já nas devDeps). Vitest. Wrap em `MemoryRouter` ou `BrowserRouter` quando precisar.

### Arquivos a criar

**`pages/auth/LoginPage.test.tsx`**:
- Renderiza campos email/senha + botão Entrar
- Submit vazio: HTML5 validation bloqueia
- Submit com creds válidas → mock `/auth/login` → navega `/dashboard` (ADMIN) ou `/portal` (CLIENT)
- Mock 401 → mensagem de erro visível
- Loading state durante request
- Link "Esqueci a senha" navega pra `/esqueci-senha`

**`pages/auth/ForgotPasswordPage.test.tsx`**:
- Submit chama `/auth/forgot-password` → mostra "E-mail enviado"

**`router/guards.test.tsx`** (MemoryRouter):
- `<ProtectedRoute>` sem auth → redireciona `/login`
- `<ProtectedRoute roles={['ADMIN']}>` com user CLIENT → redireciona `/portal`
- `<ProtectedRoute roles={['CLIENT']}>` com user CLIENT → renderiza children
- `<GuestOnly>` com user autenticado → ADMIN vai pra `/dashboard`, CLIENT pra `/portal`

**`components/layout/Sidebar.test.tsx`** (MemoryRouter):
- User ADMIN: renderiza todos items Admin (Dashboard, Clientes, Tarefas, etc); NÃO renderiza "Portal do Cliente"
- User CLIENT: renderiza APENAS "Portal do Cliente"; NÃO renderiza Dashboard
- User null: fallback ADMIN, renderiza admin nav
- Initials: "Ana Silva" → "AS"; "Pedro" → "PE"
- Footer role label: "Administrador" vs "Cliente"

---

# Tarefa 4 — Rodar suite completa + coverage

```bash
# Backend unit
cd apps/api
pnpm test -- --runInBand --coverage

# Backend e2e (postgres test tem que estar UP na porta 5433)
pnpm test:e2e

# Frontend
cd ../web
pnpm test -- --coverage

cd ../..
```

Colete:
- Total passed/failed por suite
- Coverage global de cada app (statements/branches/functions/lines)

---

# Tarefa 5 — Commit + push

Convenção Conventional Commits. Split em 2 commits:

```bash
git add apps/api/test/ apps/api/src/**/*.spec.ts
git commit -m "test(api): bateria extensiva unit + e2e

- Unit: guards (access-token, roles, client-resource), http-exception filter, auth.service com mocks
- E2E: app health, auth completo, users RBAC, clients RBAC, transactions (approve/reject/pay/bulk), tasks, reconciliation, cash-flow, documents
- Postgres test em container finex-pg-test porta 5433
- Setup helpers: createTestApp, cleanDatabase, factories, loginAs

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"

git add apps/web/
git commit -m "test(web): unit tests UI primitivos + integration auth/guards/sidebar

- UI: Badge, Button, Card, Input, MetricCard, Modal, DataTable, ProgressBar, StatusDot
- Store: auth.store (setAuth/setAccessToken/reset/imutabilidade)
- Utils: cn, format (currency/date/cnpj/daysUntil ampliado)
- Services: api interceptor 401→refresh→retry com axios-mock-adapter
- Pages: LoginPage, ForgotPasswordPage
- Router: ProtectedRoute, GuestOnly
- Layout: Sidebar role-based rendering

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"

git push origin main
```

---

# Critério de sucesso

A missão só tá completa se:

- [ ] `pnpm --filter @finex/api test` → **0 failing**
- [ ] `pnpm --filter @finex/api test:e2e` → **0 failing**
- [ ] `pnpm --filter @finex/web test` → **0 failing**
- [ ] Coverage ≥ 70% global em cada app (statements)
- [ ] Commits feitos e pushed
- [ ] Postgres container **para** no fim: `docker stop finex-pg-test && docker rm finex-pg-test`

Se um teste falha por bug real no código do service/component: **corrige o fonte** e explica no relatório. Não pula teste nem relaxa asserção sem justificativa.

---

# Relatório final (no fim da execução)

Imprima no chat um resumo no formato:

```
=== FINEX BPO — BATERIA DE TESTES ===

Backend unit:   X suites / Y tests passed
Backend e2e:    X suites / Y tests passed
Frontend:       X suites / Y tests passed

Coverage API:  stmts=% / branches=% / functions=% / lines=%
Coverage Web:  stmts=% / branches=% / functions=% / lines=%

Bugs encontrados e corrigidos:
- [path:linha] descrição do bug → correção

Decisões técnicas:
- ...

Commits:
- hash: título
- hash: título

Pushed to: https://github.com/pedrormc/SERGINN main
```

---

# Convenções do código

- TypeScript strict, sem `any`
- Arquivos kebab-case, classes PascalCase, vars camelCase
- Sem emojis no código ou commits
- Prettier: aspas simples, sem ponto-vírgula, trailing comma all
- Commit: Conventional Commits

---

# Observações finais

- Se `pnpm install` demorar, é normal (primeiro clone)
- O frontend usa Vite 6 + Vitest 2 — `vitest.config.ts` é separado de `vite.config.ts` de propósito (evita conflito de tipos)
- Backend usa TypeORM com `synchronize=true` em NODE_ENV≠production, então o schema é criado automaticamente ao subir a app em teste
- Dados de seed pra referência: 4 users (`admin@finexbpo.com.br`/`Admin@123` + outros), 6 clients (Planatel, TechMax, Visão, Construtech, Café Gourmet, Logística), 30 transactions, 10 tasks. Nos testes não use seeds — crie entities direto com factories.

Execute tudo sequencialmente. Quando terminar, mostre o relatório e pergunta se o usuário quer revisar antes do push, ou já pode pushar direto.
