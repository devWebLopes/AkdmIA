---
name: Treino Diário App
description: Expo mobile fitness app — architecture decisions and gotchas for future sessions.
---

## Key decisions

- **No backend** — all data via AsyncStorage (`@treino:*` keys). Do not add a DB unless user requests.
- **Dark theme** — `#0A0E1A` background. Colors defined in `constants/colors.ts` with both `light` and `dark` entries.
- **WorkoutContext** is the single source of truth (`context/WorkoutContext.tsx`). Holds: exercicios, treinos, sessoes, sessaoAtiva.
- **ID generation** — `Date.now().toString() + Math.random().toString(36).substr(2, 9)`. Never use `uuid`.
- **Default exercises** — 12 seeded on first launch if no AsyncStorage data exists.

**Why:** Personal use MVP to validate idea. AsyncStorage avoids infrastructure complexity.

**How to apply:** Keep all future data logic in WorkoutContext. Add new storage keys as `@treino:<entity>`.

## Series tracking

`sessaoAtiva.seriesFeitas[exercicioId]: boolean[]` — array of booleans per exercise in the active session.
Completing all series marks exercise as done. `finalizarTreino()` saves session with duration calculated from `inicioTimestamp`.
