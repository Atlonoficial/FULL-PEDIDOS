# 🍕 FULL PEDIDOS

> Plataforma White-Label de Delivery SaaS

Uma plataforma completa que permite restaurantes e food services criarem seu próprio sistema de delivery personalizado.

## 📦 Estrutura do Monorepo

```
full-pedidos/
├── apps/
│   ├── api/          # Backend NestJS
│   ├── admin/        # Dashboard Admin (Next.js) 
│   └── pwa/          # PWA Cliente (Next.js)
├── packages/
│   ├── ui/           # Componentes compartilhados
│   ├── types/        # Types TypeScript
│   └── config/       # Configs compartilhadas
├── docker-compose.yml
└── turbo.json
```

## 🚀 Quick Start

### Pré-requisitos

- Node.js 20+
- pnpm 8+
- Docker & Docker Compose

### 1. Instalar dependências

```bash
pnpm install
```

### 2. Iniciar banco de dados

```bash
docker-compose up -d
```

### 3. Configurar ambiente

```bash
cp .env.example .env
```

### 4. Gerar Prisma Client e criar tabelas

```bash
pnpm db:generate
pnpm db:push
```

### 5. Iniciar desenvolvimento

```bash
# Todos os apps
pnpm dev

# Ou individualmente
cd apps/api && pnpm dev
```

## 🔗 URLs

| Aplicação | URL | Descrição |
|-----------|-----|-----------|
| API | http://localhost:3001 | Backend NestJS |
| Swagger | http://localhost:3001/docs | Documentação API |
| Admin | http://localhost:3000 | Dashboard |
| PWA | http://localhost:3002 | App Cliente |

## 🔧 Stack Tecnológico

### Backend
- **NestJS** - Framework Node.js
- **Prisma** - ORM
- **PostgreSQL** - Banco de dados
- **Redis** - Cache
- **Socket.io** - Real-time

### Frontend
- **Next.js 14** - App Router
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **TanStack Query** - Data fetching
- **Zustand** - State management

## 📋 Scripts Disponíveis

```bash
# Desenvolvimento
pnpm dev          # Inicia todos os apps
pnpm build        # Build de produção
pnpm lint         # Lint

# Banco de dados
pnpm db:generate  # Gera Prisma Client
pnpm db:push      # Sync schema -> DB
pnpm db:migrate   # Cria migration
pnpm db:studio    # Abre Prisma Studio

# Docker
docker-compose up -d    # Inicia PostgreSQL + Redis
docker-compose down     # Para os containers
```

## 🎨 Design System

### Cores Principais

| Cor | Hex | Uso |
|-----|-----|-----|
| Primary | `#FF6B35` | CTAs, botões principais |
| Secondary | `#004E89` | Headers, navegação |
| Accent | `#F7931E` | Badges, destaques |
| Success | `#00C896` | Confirmações |
| Error | `#FF4757` | Alertas, erros |

### Fontes
- **Poppins** - Títulos
- **Inter** - Textos

## 📱 Funcionalidades

### MVP Core
- ✅ Autenticação JWT
- ✅ CRUD Produtos/Categorias
- ✅ Sistema de Pedidos
- ✅ WebSocket real-time
- ✅ Sistema de Cupons
- ✅ Avaliações

### Em Desenvolvimento
- ⏳ Dashboard Admin
- ⏳ PWA Cliente
- ⏳ Pagamentos (Mercado Pago)
- ⏳ Notificações Push

## 📄 Licença

Proprietário - Todos os direitos reservados.
