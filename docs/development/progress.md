# Progress

**Обновлено:** 2026-12-11  
**Текущая фаза:** Phase 3 — Games & Invitations  
**Статус фазы:** DONE

## Сводка

| Phase | Статус | Задачи DONE / всего |
|-------|--------|---------------------|
| 0 Product & Architecture | DONE | 1 / 1 |
| 1 Foundation | DONE | 8 / 8 |
| 2 Auth & Profile | DONE | 9 / 9 |
| 3 Games & Invitations | DONE | 11 / 11 |
| 4 Wishes | TODO | 0 / 6 |
| 5 Draw | TODO | 0 / 8 |
| 6 Recipient & Gifts | TODO | 0 / 7 |
| 7 Chat | TODO | 0 / 9 |
| 8 Notifications & Lifecycle | TODO | 0 / 8 |
| 9 Polish & Release | TODO | 0 / 8 |

## Сейчас

- Создание игры (wizard), список, хаб RECRUITING, настройки, панель организатора.
- Приглашения: code + token, preview, join, copy/share.
- Участники: список, удаление org’ом, leave до draw, rejoin.
- Race guard на join (`SELECT … FOR UPDATE`).
- Defaults: OQ-01A (organizerPlays), OQ-18 (`drawAt < giftDeadlineAt ≤ exchangeAt`).

## Проверки Phase 3

- `pnpm typecheck` / `lint` / `build` — OK
- API: create → list → preview → join → members → leave → rejoin — OK

## Известные ограничения

- Жеребьёвка / wishes / чаты ещё не реализованы.
- Cancel после draw — не в этом этапе (только RECRUITING).
- Rate limit invite-by-code — in-memory на процесс API.
- Архив на UI пока не выделен отдельной страницей (API `?filter=archived` есть).

## Следующая задача

**`WISH-001` — Wishes upsert API** (старт Phase 4) после подтверждения.
