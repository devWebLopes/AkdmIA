# Treino Diário

App Android de controle de treino de musculação. Permite cadastrar treinos e exercícios, registrar séries durante a sessão, usar timer de descanso e visualizar histórico no calendário.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)
- Mobile: Expo (React Native), expo-router, AsyncStorage

## Where things live

- Expo app: `artifacts/treino-app/`
- App state/persistence: `artifacts/treino-app/context/WorkoutContext.tsx`
- Screens: `artifacts/treino-app/app/(tabs)/` + `app/treino/` + `app/exercicio/`
- Colors/theme: `artifacts/treino-app/constants/colors.ts`
- Components: `artifacts/treino-app/components/`

## Architecture decisions

- AsyncStorage only — no backend DB needed for personal use MVP
- Dark theme (navy `#0A0E1A`) for the fitness aesthetic
- WorkoutContext holds all state: exercicios, treinos, sessoes, sessaoAtiva
- Series tracking via `sessaoAtiva.seriesFeitas[exercicioId]: boolean[]`
- Exercicios library is seeded with 12 default exercises on first launch

## Product

- Cadastro de exercícios (biblioteca) e treinos (com divisões A/B/C/D)
- Sessão ativa com checklist de séries por exercício (marca automaticamente como completo)
- Timer de descanso configurável (30s / 60s / 90s / 120s) com modal
- Finalização de treino com duração calculada
- Calendário mostrando dias treinados com histórico por mês
- Perfil com estatísticas (total de treinos, sequência, média de duração)

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- Data persistence via AsyncStorage — keys prefixed with `@treino:`
- Exercícios padrão são carregados na primeira execução se não houver dados salvos
- ID generation: `Date.now().toString() + Math.random().toString(36).substr(2, 9)` (sem uuid)

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
