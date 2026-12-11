# Уведомления (in-app)

## Канал MVP

Только внутренние уведомления веб-приложения. Telegram / email / Web Push — backlog.

## Ограничение продукта

In-app **не гарантирует** доставку пользователю, который не открывает приложение. Зафиксировать в UX копирайте и org-подсказках.

## Типы событий

| Type | Кому |
|------|------|
| `DRAW_APPROACHING` | Участники |
| `DRAW_COMPLETED` | Участники |
| `DRAW_FAILED_NOT_ENOUGH_MEMBERS` | Организатор |
| `RECIPIENT_NOT_REVEALED_REMINDER` | Участники без reveal |
| `NEW_MESSAGE` | Получатель сообщения |
| `WISHES_UPDATED` | Даритель (Санта) |
| `GIFT_DEADLINE_APPROACHING` | Участники |
| `EXCHANGE_STARTED` | Участники |
| `ORG_REMINDER` | Участники (инициатор — org) |
| `GAME_COMPLETED` | Участники |

## Поведение UI

- Центр уведомлений
- Unread badge
- Mark read / mark all
- Deep link на экран
- Корректность при нескольких играх (`gameId` в payload)

## Дедуп

Unique `(userId, dedupeKey)`, например `DRAW_COMPLETED:{gameId}` или `NEW_MESSAGE:{conversationId}:{messageId}`.

## Безопасность payload

Не включать секретные identity до reveal; не включать полный текст длинных messages при необходимости — preview + link.
