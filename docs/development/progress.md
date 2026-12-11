# Progress

**Обновлено:** 2026-12-11  
**Текущая фаза:** Phase 7 — Chat  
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
| 8 Notifications & Lifecycle | TODO | 0 / 8 |
| 9 Polish & Release | TODO | 0 / 8 |

## Сейчас

- Conversations на draw; list с `my_recipient` / `my_santa` без linkage.
- Messages REST + Idempotency-Key; unread/read; report; rate limit.
- Socket.IO `/chat` (OQ-17A); UI list + thread.
- `CHAT_MESSAGE` notifications без giver identity.
- Isolation tests для mutual pair.

## Проверки Phase 7

- `pnpm --filter @secret-santa/api test` — OK (12)
- `pnpm typecheck` / `lint` / `build` — OK

## Известные ограничения

- Notification center UI — Phase 8.
- Org lifecycle EXCHANGE/COMPLETED — Phase 8.
- Attachments/reactions — out of MVP.

## Следующая задача

**`NOTIFY-001` — Notifications schema + CRUD API** (старт Phase 8) после подтверждения.
  _(Notification rows уже пишутся; Phase 8 — list/read/badge UI + reminders/lifecycle.)_
