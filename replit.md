# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.

## Artifacts

- **QueueFree** (`artifacts/queuefree`): Pre-order food pickup web app for Indian college canteens, food courts, and bakeries. React + Vite, served at `/`. Uses zustand for cart state, Tanstack Query + orval-generated hooks for API, framer-motion for animations, lucide-react for icons (no emojis). Brand: orange #FF6B35, navy #1A1A2E, teal #00D4AA.
- **API Server** (`artifacts/api-server`): Express API at port 8080. In-memory mock store seeded with 6 vendors (Indian menus), reviews, coupons (`COLLEGE30`, `WELCOME50`, `QUEUEFREE10`), and demo orders for "Priya Sharma". No DB, no auth, no payment integration — fully demo-ready.
- **Mockup Sandbox** (`artifacts/mockup-sandbox`): Component preview server.
