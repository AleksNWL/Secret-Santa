# Progress

**Обновлено:** 2026-12-11  
**Текущая фаза:** Phase 1 — Project Foundation  
**Статус фазы:** DONE

## Сводка

| Phase | Статус | Задачи DONE / всего |
|-------|--------|---------------------|
| 0 Product & Architecture | DONE | 1 / 1 |
| 1 Foundation | DONE | 8 / 8 |
| 2 Auth & Profile | TODO | 0 / 9 |
| 3 Games & Invitations | TODO | 0 / 11 |
| 4 Wishes | TODO | 0 / 6 |
| 5 Draw | TODO | 0 / 8 |
| 6 Recipient & Gifts | TODO | 0 / 7 |
| 7 Chat | TODO | 0 / 9 |
| 8 Notifications & Lifecycle | TODO | 0 / 8 |
| 9 Polish & Release | TODO | 0 / 8 |

## Сейчас

- Monorepo `apps/api` + `apps/web` на pnpm.
- NestJS `/health` (с проверкой Postgres), Zod env fail-fast, global exception filter.
- React/Vite/Router/TanStack Query/Tailwind skeleton + API client + toast baseline.
- Prisma core schema + migration `init_core` (User, AuthIdentity, Session, Game, GameMember, Invitation, WishlistItem, Notification, GameEvent).
- Docker Compose: `docker:db` (Postgres :55432) и полный `docker:up`.
- ESLint / Prettier / GitHub Actions CI skeleton.
- Draw/Chat tables отложены до Phase 5/7.

## Проверки Phase 1

- `pnpm typecheck` — OK
- `pnpm lint` — OK
- `pnpm build` — OK
- `GET /health` — OK (`{"status":"ok",...}`)
- `prisma migrate` — OK

## Известные ограничения

- Порты по умолчанию: API **3100**, Postgres **55432**, Web **5173** (чтобы реже конфликтовать с другими локальными сервисами).
- Полный `docker compose up --build` не прогонялся end-to-end в этой сессии (проверены db + host API); Dockerfiles добавлены.
- OQ из Phase 0 всё ещё OPEN; для Phase 2 критичны ответы ближе к AUTH/GAME задачам.
- Визуал главной — временный каркас, не финальный UI.

## Следующая задача

**`AUTH-001` — Yandex OAuth start + callback** (старт Phase 2) после явного подтверждения.
