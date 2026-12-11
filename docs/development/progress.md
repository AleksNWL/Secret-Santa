# Progress

**Обновлено:** 2026-12-11  
**Текущая фаза:** Phase 5 — Draw Engine  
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
| 6 Recipient & Gifts | TODO | 0 / 7 |
| 7 Chat | TODO | 0 / 9 |
| 8 Notifications & Lifecycle | TODO | 0 / 8 |
| 9 Polish & Release | TODO | 0 / 8 |

## Сейчас

- Classic derangement (`crypto.randomInt` + Fisher–Yates, fallback cycle).
- `POST /games/:id/draw/start` (org) + `GET .../draw/status` (без пар).
- Транзакция: `FOR UPDATE` → DRAWING → assignments + conversations → invites off → PREPARING.
- Cron каждую минуту для `drawAt <= now` + n&lt;3 → notify org (dedupe).
- Hub/manage: CTA «Запустить жеребьёвку»; PREPARING/DRAWING без recipient.
- OQ-04 → A (персистить DRAWING).

## Проверки Phase 5

- `pnpm --filter @secret-santa/api test:unit` — OK (6)
- `pnpm --filter @secret-santa/api test:integration` — OK (2, concurrency)
- `pnpm typecheck` / `lint` / `build` — OK

## Известные ограничения

- Reveal получателя и gift progress — Phase 6.
- In-app notification center UI — Phase 8 (записи в БД уже создаются).
- Chat messages — Phase 7 (Conversation shell создаётся на draw).

## Следующая задача

**`RECIPIENT-001` — Reveal API (no leak before)** (старт Phase 6) после подтверждения.
