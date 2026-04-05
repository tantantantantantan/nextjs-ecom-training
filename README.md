# Next.js E-Commerce Training

A full-stack e-commerce training project built with **Next.js (App Router)**, **TypeScript**, **PostgreSQL**, **Prisma**, and **NextAuth**. Designed to practice building and testing real-world web applications.

## Tech Stack

- **Next.js 15** (App Router) + TypeScript (strict)
- **Prisma ORM** + **PostgreSQL**
- **NextAuth** (Credentials provider)
- **Zod** for validation
- **bcryptjs** for password hashing
- **Vitest** + **React Testing Library** for unit/integration tests
- **Playwright** for E2E tests

## Quick Start

### 1. Prerequisites

- Node.js 20+
- Docker + Docker Compose
- npm

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment

```bash
cp .env.example .env
```

Edit `.env` if needed (defaults work with the included docker-compose).

### 4. Start PostgreSQL with Docker

```bash
docker compose up -d
```

### 5. Set up the database

```bash
npm run db:push   # Create tables from Prisma schema
npm run db:seed   # Seed initial data (users + products)
```

### 6. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Seed Credentials

| Role  | Email              | Password    |
|-------|--------------------|-------------|
| Admin | admin@example.com  | admin1234   |
| User  | user@example.com   | user1234    |

## API Endpoints

### Public
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/products` | List products (supports `q`, `page`, `pageSize`) |
| GET | `/api/products/[id]` | Get product by ID |
| GET | `/api/cart` | Get current session cart |
| POST | `/api/cart/items` | Add item `{ productId, qty }` |
| PATCH | `/api/cart/items` | Update item qty (qty=0 removes) |
| DELETE | `/api/cart/items?productId=` | Remove item |
| POST | `/api/orders` | Create order from cart |

### Admin (requires ADMIN role)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/products` | List all products |
| POST | `/api/admin/products` | Create product |
| PATCH | `/api/admin/products/[id]` | Update product |
| DELETE | `/api/admin/products/[id]` | Delete product |

## Running Tests

### Unit + Integration Tests (Vitest)

```bash
npm test           # Run all unit/integration tests
npm run test:unit  # Same as above
npm run test:watch # Watch mode
```

### E2E Tests (Playwright)

```bash
npm run test:e2e
```

## Project Structure

```
├── docker-compose.yml
├── prisma/
│   ├── schema.prisma
│   └── seed.ts
├── src/
│   ├── app/
│   │   ├── api/
│   │   ├── products/
│   │   ├── cart/
│   │   ├── checkout/
│   │   ├── admin/
│   │   └── ...
│   ├── db/
│   ├── services/
│   ├── schemas/
│   └── lib/
└── tests/
    ├── unit/
    ├── integration/
    └── e2e/
```
