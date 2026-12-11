# Progress

**Обновлено:** 2026-12-11  
**Текущая фаза:** Phase 4 — Wishes & Wishlist  
**Статус фазы:** DONE

## Сводка

| Phase | Статус | Задачи DONE / всего |
|-------|--------|---------------------|
| 0 Product & Architecture | DONE | 1 / 1 |
| 1 Foundation | DONE | 8 / 8 |
| 2 Auth & Profile | DONE | 9 / 9 |
| 3 Games & Invitations | DONE | 11 / 11 |
| 4 Wishes | DONE | 6 / 6 |
| 5 Draw | TODO | 0 / 8 |
| 6 Recipient & Gifts | TODO | 0 / 7 |
| 7 Chat | TODO | 0 / 9 |
| 8 Notifications & Lifecycle | TODO | 0 / 8 |
| 9 Polish & Release | TODO | 0 / 8 |

## Сейчас

- Анкета участника: displayName / wishes / antiWishes (OQ-02A, OQ-03A — необязательно).
- Wishlist CRUD, цены в ₽ на API / копейки в БД.
- Индикаторы заполненности на hub/manage (`wishesFilled`).
- После draw: hook уведомления Санте (`WISHES_UPDATED`) при наличии `DrawAssignment`.
- `GET /games/:id/recipient/wishes` — gated (reveal + assignment); до draw → 409.
- Добавлена таблица `draw_assignments` (без алгоритма жеребьёвки).

## Проверки Phase 4

- `pnpm typecheck` / `lint` / `build` — OK
- API: upsert wishes → add/delete wishlist → hub counts → recipient gated 409 — OK

## Известные ограничения

- Уведомление Санте реально доставится только после Phase 5 (когда появятся assignments).
- Recipient wishes полноценно заработают после Phase 5–6 (draw + reveal).
- Редактирование wishlist item (PATCH) есть в API; в UI пока add/delete.

## Следующая задача

**`DRAW-001` — Derangement pure function + unit tests** (старт Phase 5) после подтверждения.
