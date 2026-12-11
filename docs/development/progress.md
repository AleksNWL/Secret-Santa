# Progress

**Обновлено:** 2026-12-11  
**Текущая фаза:** Phase 8 — Notifications & Lifecycle  
**Статус фазы:** DONE

## Сводка

| Phase | Статус | Задачи DONE / всего |
|-------|--------|---------------------|
| 0 Product & Architecture | DONE | 1 / 1 |
| 1 Foundation | DONE | 8 / 8 |
| 2 Auth & Profile | DONE | 9 / 9 |
| 3 Games & Invitations | DONE | 11 / 11 |
| 4 Wishes | DONE | 6 / 6 |
| 5 Draw | DONE | 8 / 8 |
| 6 Recipient & Gifts | DONE | 7 / 7 |
| 7 Chat | DONE | 9 / 9 |
| 8 Notifications & Lifecycle | DONE | 8 / 8 |
| 9 Polish & Release | TODO | 0 / 8 |

## Сейчас

- Notifications CRUD + unread badge + center UI.
- Reminder cron: draw/gift/reveal; auto EXCHANGE по `exchangeAt`.
- Lifecycle: exchange start, complete, cancel (RECRUITING/PREPARING), org reminders.
- OQ-08/09/10 → A.
- Chat write только PREPARING/EXCHANGE; COMPLETED — read-only.

## Проверки Phase 8

- `pnpm --filter @secret-santa/api test` — OK (14)
- `pnpm typecheck` / `lint` / `build` — OK

## Известные ограничения

- In-app only (нет email/push).
- Visual polish / a11y / prod deploy — Phase 9.

## Следующая задача

**`RELEASE-001` — Visual concept ADR + tokens** (старт Phase 9) после подтверждения.
