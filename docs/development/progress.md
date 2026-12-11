# Progress

**Обновлено:** 2026-12-11  
**Текущая фаза:** Phase 6 — Recipient & Gifts  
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
| 7 Chat | TODO | 0 / 9 |
| 8 Notifications & Lifecycle | TODO | 0 / 8 |
| 9 Polish & Release | TODO | 0 / 8 |

## Сейчас

- `GET/POST /games/:id/recipient` — sealed `{ revealed: false }` до `recipientViewedAt`.
- Envelope UI + reduced-motion; профиль/wishes/wishlist получателя.
- `PATCH /games/:id/members/me/gift` — независимые timestamps (OQ-07A).
- Hub gift progress CTA; manage overview aggregates без assignment graph.
- Withdraw после draw через `withdrawnAt` (OQ-06).

## Проверки Phase 6

- `pnpm --filter @secret-santa/api test` — OK (10: draw + recipient secrecy)
- `pnpm typecheck` / `lint` / `build` — OK

## Известные ограничения

- Org clear для giftGiven/received (короткое окно) — не в MVP UI.
- Chat / WS — Phase 7.
- Notification center UI — Phase 8.

## Следующая задача

**`CHAT-001` — Conversation model + create on draw** (старт Phase 7) после подтверждения.
  _(Conversation shell уже создаётся на draw — Phase 7: messages/list/WS.)_
