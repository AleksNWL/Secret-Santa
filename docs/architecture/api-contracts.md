# API-контракты (предварительные)

REST JSON. Auth: session cookie (если не указано иное). Ошибки: `{ code, message }`.

Это черновик контрактов для Phase 0; детали полей уточняются при реализации, но границы authZ и secrecy — обязательны.

## Auth

| Method | Path | Access | Назначение |
|--------|------|--------|------------|
| GET | `/auth/yandex` | public | Redirect to Yandex |
| GET | `/auth/yandex/callback` | public | OAuth callback → session |
| POST | `/auth/logout` | auth | Revoke current session |
| POST | `/auth/logout-all` | auth | Revoke all sessions |

## Users

| Method | Path | Access | Назначение |
|--------|------|--------|------------|
| GET | `/users/me` | auth | Текущий пользователь |
| PATCH | `/users/me/onboarding` | auth | Завершить onboarding |
| PATCH | `/users/me` | auth+onboarded | Профиль |
| DELETE | `/users/me` | auth | Удаление аккаунта |

## Games

| Method | Path | Access | Назначение |
|--------|------|--------|------------|
| GET | `/games` | auth | Мои игры (active/archived query) |
| POST | `/games` | auth | Создать игру |
| GET | `/games/:id` | member | Хаб игры **без** secret assignments |
| PATCH | `/games/:id` | organizer | Допустимые настройки |
| POST | `/games/:id/cancel` | organizer | Отмена |
| POST | `/games/:id/complete` | organizer | Завершение |
| POST | `/games/:id/transition/exchange` | organizer | Ручной EXCHANGE (если OQ-08) |

### Game hub DTO (секреты)

Не включать: полный список assignments, чужих recipient identities, chat contents.

Включать: status, dates, budget, myMembership (role, gift timestamps, `hasRevealedRecipient`), counts, my unread, CTA flags.

## Members

| Method | Path | Access | Назначение |
|--------|------|--------|------------|
| GET | `/games/:id/members` | member | Список (без тайн) |
| DELETE | `/games/:id/members/:memberId` | organizer | Удалить до draw |
| POST | `/games/:id/leave` | member | Выход (правила по статусу) |
| PATCH | `/games/:id/members/me/gift` | playing member | giftSelected/Ready/Given/Received |

## Invitations

| Method | Path | Access | Назначение |
|--------|------|--------|------------|
| GET | `/games/:id/invitation` | organizer | code + url |
| POST | `/games/:id/invitation/rotate` | organizer | optional |
| GET | `/invitations/:token` | public/auth | Preview |
| POST | `/invitations/:token/join` | auth | Join |
| POST | `/invitations/join-by-code` | auth | `{ code }` |

## Wishes

| Method | Path | Access | Назначение |
|--------|------|--------|------------|
| GET | `/games/:id/wishes/me` | member | Свои wishes + items |
| PUT | `/games/:id/wishes/me` | member | Upsert анкеты |
| POST | `/games/:id/wishlist/items` | member | Add item |
| PATCH | `/games/:id/wishlist/items/:itemId` | owner | Edit |
| DELETE | `/games/:id/wishlist/items/:itemId` | owner | Delete |
| GET | `/games/:id/recipient/wishes` | member + revealed | Wishes получателя |

## Draw

| Method | Path | Access | Назначение |
|--------|------|--------|------------|
| POST | `/games/:id/draw/start` | organizer | Досрочный запуск |
| GET | `/games/:id/draw/status` | organizer | Статус/ошибка последней попытки (без пар) |

## Recipient

| Method | Path | Access | Назначение |
|--------|------|--------|------------|
| GET | `/games/:id/recipient` | playing member | Если не revealed → `{ revealed: false }`; если да → recipient profile |
| POST | `/games/:id/recipient/reveal` | playing member | Фиксирует просмотр, возвращает recipient |

**Критично:** до reveal никакой identity получателя.

## Chat

| Method | Path | Access | Назначение |
|--------|------|--------|------------|
| GET | `/games/:id/conversations` | member | Список доступных направлений (с учётом reveal rules) |
| GET | `/conversations/:id/messages` | participant | История |
| POST | `/conversations/:id/messages` | participant | Отправка (+ Idempotency-Key) |
| POST | `/conversations/:id/read` | participant | Mark read |
| POST | `/messages/:id/report` | participant | Жалоба |

### Conversation list item DTO

```text
id, direction: my_recipient | my_santa,
title (display rules), unreadCount, lastMessagePreview?, updatedAt
```

Без связи между парными диалогами.

## Notifications

| Method | Path | Access | Назначение |
|--------|------|--------|------------|
| GET | `/notifications` | auth | Список |
| POST | `/notifications/:id/read` | owner | Mark read |
| POST | `/notifications/read-all` | auth | Mark all |
| GET | `/notifications/unread-count` | auth | Badge |

## Organizer manage

| Method | Path | Access | Назначение |
|--------|------|--------|------------|
| GET | `/games/:id/manage/overview` | organizer | Progress aggregates, **не** assignment graph |
| POST | `/games/:id/reminders` | organizer | Org reminder notification |

## WebSocket (черновик)

| Event | Направление | Notes |
|-------|-------------|-------|
| `connection` auth | C→S | session cookie / token |
| `conversation:join` | C→S | authZ |
| `message:new` | S→C | payload без anon leak |
| `message:send` | C→S | optional vs REST |
| `notification:new` | S→C | optional |

## Типовые ошибки

| code | HTTP |
|------|------|
| `UNAUTHORIZED` | 401 |
| `FORBIDDEN` | 403 |
| `NOT_FOUND` | 404 |
| `INVITE_INACTIVE` | 410 |
| `DRAW_NOT_ENOUGH_MEMBERS` | 409 |
| `DRAW_ALREADY_DONE` | 409 |
| `GAME_STATE_INVALID` | 409 |
| `RECIPIENT_NOT_REVEALED` | 409 |
| `RATE_LIMITED` | 429 |
| `VALIDATION_ERROR` | 400 |
