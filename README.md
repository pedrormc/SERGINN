# Finex BPO

Sistema SaaS de **BPO (Business Process Outsourcing) Financeiro** para escritórios de consultoria que gerenciam múltiplos clientes empresariais. Backend em NestJS (TypeScript) + Frontend em React 18 + Vite + Tailwind, com dois perfis de acesso: **Admin/Analista** (equipe BPO) e **Cliente** (empresa atendida — Portal).

## Pré-requisitos

- **Node.js** 20+
- **pnpm** 9+ (`npm install -g pnpm@9`)
- **Docker** e **Docker Compose** (v5+)

## Quick start — Docker

```bash
# 1. Clone e entre na pasta
git clone https://github.com/pedrormc/SERGINN.git finex-bpo
cd finex-bpo

# 2. Copie o .env
cp .env.example .env

# 3. Suba tudo
docker compose -f docker-compose.dev.yml up -d

# 4. Popular banco com seeds (primeiro run)
docker exec finex-api pnpm seed

# Acesse:
# Web:     http://localhost:5173
# API:     http://localhost:3001/api/v1
# Swagger: http://localhost:3001/api/docs
```

## Quick start — Sem Docker

```bash
# 1. Instale dependências no monorepo
pnpm install

# 2. Suba um Postgres (via Docker)
docker run -d --name finex-pg -p 5432:5432 \
  -e POSTGRES_DB=finex_bpo \
  -e POSTGRES_USER=finex \
  -e POSTGRES_PASSWORD=finex_dev_pass \
  postgres:15-alpine

# 3. Configure .env da API
cp apps/api/.env.example apps/api/.env
# edite JWT_ACCESS_SECRET e JWT_REFRESH_SECRET com strings >= 32 chars

# 4. Popule seeds
pnpm api:seed

# 5. Rode a API (terminal 1)
pnpm api:dev

# 6. Configure e rode o Web (terminal 2)
cp apps/web/.env.example apps/web/.env
pnpm web:dev
```

## Credenciais dos seeds

| E-mail | Senha | Role | Observação |
|---|---|---|---|
| `admin@finexbpo.com.br` | `Admin@123` | ADMIN | Admin master |
| `ana@finexbpo.com.br` | `Admin@123` | ADMIN | Analista Ana Silva |
| `pedro@finexbpo.com.br` | `Admin@123` | ADMIN | Analista Pedro Costa |
| `lucas@planatel.com.br` | `Cliente@123` | CLIENT | Cliente (Planatel Ltda) |

## Roles e acessos

| Recurso | ADMIN | CLIENT |
|---|---|---|
| Todos os clientes | ✅ | ❌ (apenas próprio) |
| Criar/editar clientes e usuários | ✅ | ❌ |
| Aprovar pagamentos | ✅ | ✅ (apenas próprio) |
| Upload documentos | ✅ | ✅ (apenas próprio) |
| Conciliação bancária | ✅ | ❌ |
| Portal do Cliente | ❌ | ✅ |

## Estrutura

```
finex-bpo/
├── apps/
│   ├── api/        # NestJS + TypeORM + Postgres
│   └── web/        # React 18 + Vite + Tailwind + Zustand
├── docs/           # Prompt de referência
├── .github/workflows/ci.yml
├── docker-compose.yml
├── docker-compose.dev.yml
└── README.md
```

## Stack

**Backend**
- NestJS 10 + TypeScript strict
- TypeORM + PostgreSQL 15
- JWT (access 15m + refresh 7d cookie httpOnly)
- Passport + bcrypt (salt 12)
- class-validator / class-transformer
- Swagger (apenas em dev) — `http://localhost:3001/api/docs`
- Helmet, CORS, Throttler (5/15min login, 100/min global)
- Jest + Supertest

**Frontend**
- React 18 + Vite 6 + TypeScript strict
- Tailwind v3 (tokens do mockup)
- Zustand (auth store)
- Axios com interceptor 401 → refresh → retry
- React Router v6 com guards por role
- Chart.js via react-chartjs-2 (linha realizado+projetado, barras)
- Vitest + Testing Library

## Scripts

```bash
pnpm api:dev      # API em modo watch
pnpm web:dev      # Web em modo dev
pnpm api:seed     # Popula banco com seeds
pnpm build        # Build de api e web
pnpm test         # Roda todos os testes
pnpm typecheck    # Type check sem build
```

## Testes

```bash
# Backend (Jest + Supertest)
pnpm --filter @finex/api test

# Frontend (Vitest + Testing Library)
pnpm --filter @finex/web test
```

## Desenvolvimento

Referência visual completa em `apps/web/reference/mockup.html`. Todos os tokens (cores, fontes, espaçamentos) estão mapeados em `apps/web/tailwind.config.ts`.

Prompt de especificação completo em `docs/prompt.md`.

## License

UNLICENSED — uso interno Singular Group.
