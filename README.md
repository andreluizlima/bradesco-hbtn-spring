# AMC3DPrint Manager v2.0

Sistema web para gestão integrada de operações de impressão 3D.

## Stack

| Camada | Tecnologia |
|--------|-----------|
| Backend | NestJS + TypeScript + TypeORM |
| Banco | PostgreSQL 15 |
| Frontend | React 18 + Vite + React Query + Zustand |
| Infra | Docker Compose + Nginx |

## Instalação rápida (Docker)

```bash
git clone https://github.com/seu-usuario/amc3dprint.git
cd amc3dprint

# 1. Crie o .env do backend
cp backend/.env.example backend/.env

# 2. Suba tudo
docker compose up -d

# Frontend: http://localhost:5173
# API:      http://localhost:3000/api
# Swagger:  http://localhost:3000/api/docs
```

## Desenvolvimento local (sem Docker)

```bash
# 1. Sobe apenas o banco
docker compose -f docker-compose.dev.yml up -d

# 2. Backend
cd backend
cp .env.example .env   # edite se necessário
npm install
npm run start:dev      # http://localhost:3000

# 3. Frontend (outro terminal)
cd frontend
cp .env.example .env
npm install
npm run dev            # http://localhost:5173
```

## Primeiro acesso

Crie o primeiro usuário via API (enquanto não há tela de cadastro):

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@amc3d.com","password":"andre-0597","name":"Administrador","role":"admin"}'
```

Depois faça login em `POST /api/auth/login` e use o `accessToken` retornado no header `Authorization: Bearer <token>`.

## Módulos

| Módulo | Rota frontend | Endpoint API |
|--------|--------------|-------------|
| Dashboard | `/dashboard` | `/api/reports/summary` |
| Modelos 3D | `/models` | `/api/models` |
| Filamentos | `/filaments` | `/api/filaments` |
| Perfis de impressão | `/profiles` | `/api/profiles` |
| Catálogo | `/catalog` | `/api/products` |
| Calculadora | `/calculator` | `/api/cost-calculator` |
| Financeiro | `/financial` | `/api/financial` |
| Relatórios | `/reports` | `/api/reports/*` |

## Estrutura do projeto

```
amc3dprint/
├── backend/              # NestJS API
│   └── src/
│       ├── modules/      # Um dir por domínio (models, filaments, ...)
│       ├── common/       # Guards, interceptors, filtros
│       └── config/       # TypeORM DataSource para migrations
├── frontend/             # React + Vite
│   └── src/
│       ├── modules/      # Uma página por domínio
│       ├── components/   # Layout + UI reutilizáveis
│       ├── services/     # Axios + interceptors JWT
│       ├── store/        # Zustand (UI state)
│       └── types/        # Interfaces TypeScript
├── storage/uploads/      # Arquivos STL/OBJ (fora do git)
├── docker-compose.yml    # Produção
└── docker-compose.dev.yml# Só o banco para dev local
```

## Migrations (produção)

Em produção (`NODE_ENV=production`), o `synchronize` está desativado. Use migrations:

```bash
cd backend
npm run migration:generate -- src/database/migrations/InitialSchema
npm run migration:run
```

## Roadmap v2.1

- [ ] Tela de login com redirecionamento
- [ ] Upload real de arquivos STL/OBJ
- [ ] Paginação server-side nas tabelas
- [ ] Módulo de Ordens de Produção
- [ ] Integração Mercado Livre (webhook)
