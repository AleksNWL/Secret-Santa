# Модель данных

PostgreSQL + Prisma. Критические инварианты — **constraints в БД**, не только в коде.

## ER (логическое)

```text
User 1──* AuthIdentity
User 1──* Session
User 1──* Game (as organizer)
User 1──* GameMember
Game 1──* GameMember
Game 1──* GameInvitation
Game 1──* DrawAssignment
Game 1──* Conversation
Game 1──* Notification
Game 1──* GameEvent
GameMember 1──* WishlistItem
GameMember 1──* DrawAssignment (as giver)
GameMember 1──* DrawAssignment (as receiver)
Conversation 1──* Message
DrawAssignment 1──1 Conversation (giver→receiver direction)
```

## Сущности

### User

| Поле | Тип | Notes |
|------|-----|-------|
| id | UUID PK | Внутренний ID |
| displayName | text | |
| avatarUrl | text? | |
| onboardingCompletedAt | timestamptz? | |
| createdAt / updatedAt | timestamptz | |
| deletedAt | timestamptz? | soft delete / anonymized |

### AuthIdentity

| Поле | Тип | Notes |
|------|-----|-------|
| id | UUID PK | |
| userId | UUID FK → User | |
| provider | text | `yandex` |
| providerUserId | text | subject |
| createdAt | timestamptz | |

**Unique:** `(provider, providerUserId)`

### Session

| Поле | Тип | Notes |
|------|-----|-------|
| id | UUID PK | |
| userId | UUID FK → User | |
| tokenHash | text | хранить hash, не raw |
| expiresAt | timestamptz | |
| revokedAt | timestamptz? | |
| userAgent / ip | text? | optional audit |
| createdAt | timestamptz | |

**Index:** `(userId)`, `(tokenHash)`, `(expiresAt)`

### Game

| Поле | Тип | Notes |
|------|-----|-------|
| id | UUID PK | |
| organizerId | UUID FK → User | |
| title | text | |
| description | text? | |
| status | enum | RECRUITING…CANCELLED |
| timezone | text | IANA, e.g. `Europe/Moscow` |
| drawAt | timestamptz | |
| giftDeadlineAt | timestamptz | |
| exchangeAt | timestamptz | |
| budgetType | enum | FIXED \| RANGE |
| budgetMin / budgetMax | int? | минорные единицы (копейки для RUB) — [ADR-005](../decisions/005-money-minor-units.md) |
| currency | text | `RUB` |
| rulesText | text? | |
| drawStartedAt / drawCompletedAt | timestamptz? | |
| completedAt / cancelledAt | timestamptz? | |
| createdAt / updatedAt | timestamptz | |

**Index:** `(organizerId)`, `(status, drawAt)` для scheduler

### GameMember

| Поле | Тип | Notes |
|------|-----|-------|
| id | UUID PK | |
| gameId | UUID FK | |
| userId | UUID FK | |
| role | enum | ORGANIZER \| PARTICIPANT |
| isPlaying | boolean | false = org-only (если OQ-01) |
| displayName | text | имя в игре |
| wishes | text? | |
| antiWishes | text? | |
| profileCompletedAt | timestamptz? | |
| recipientViewedAt | timestamptz? | |
| giftSelectedAt | timestamptz? | |
| giftReadyAt | timestamptz? | |
| giftGivenAt | timestamptz? | |
| giftReceivedAt | timestamptz? | |
| leftAt | timestamptz? | выход до draw |
| withdrawnAt | timestamptz? | после draw (OQ-06) |
| createdAt / updatedAt | timestamptz | |

**Unique:** `(gameId, userId)`  
**Index:** `(gameId)`, `(userId)`

### GameInvitation

| Поле | Тип | Notes |
|------|-----|-------|
| id | UUID PK | |
| gameId | UUID FK | |
| code | text | короткий код, unique |
| token | text | длинный unguessable, unique |
| isActive | boolean | |
| deactivatedAt | timestamptz? | |
| createdAt | timestamptz | |

**Unique:** `code`, `token`  
Рекомендация: одна активная invitation на игру в v1 (можно ротировать).

### WishlistItem

| Поле | Тип | Notes |
|------|-----|-------|
| id | UUID PK | |
| memberId | UUID FK → GameMember | ON DELETE CASCADE |
| title | text | |
| url | text? | |
| approximatePrice | int? | |
| comment | text? | |
| priority | int | default 0 |
| createdAt / updatedAt | timestamptz | |

### DrawAssignment

| Поле | Тип | Notes |
|------|-----|-------|
| id | UUID PK | |
| gameId | UUID FK | |
| giverMemberId | UUID FK → GameMember | |
| receiverMemberId | UUID FK → GameMember | |
| version | int | default 1; для будущего redraw |
| createdAt | timestamptz | |

**Constraints:**

- UNIQUE `(gameId, giverMemberId)` WHERE active version
- UNIQUE `(gameId, receiverMemberId)` WHERE active version
- CHECK `giverMemberId <> receiverMemberId`
- FK оба member.gameId должны совпадать с assignment.gameId (enforce в транзакции; при возможности deferred trigger)

В v1 храним одну version=1; partial unique index на `(gameId, giverMemberId)` для `version` текущей активной.

### Conversation

| Поле | Тип | Notes |
|------|-----|-------|
| id | UUID PK | opaque |
| gameId | UUID FK | |
| assignmentId | UUID FK → DrawAssignment | 1:1 направление дарения |
| createdAt | timestamptz | |

**Важно:** не хранить «парный» conversationId. Связь взаимных пар не должна быть выводима из API.

Доступ участников определяется через assignment (giver/receiver member → user), не через денормализованные userId в открытом виде в WS payload для анонимной стороны.

### Message

| Поле | Тип | Notes |
|------|-----|-------|
| id | UUID PK | |
| conversationId | UUID FK | |
| senderMemberId | UUID FK → GameMember | |
| body | text | plain text |
| clientIdempotencyKey | text? | |
| createdAt | timestamptz | |
| editedAt | timestamptz? | v1 можно без edit |
| deletedAt | timestamptz? | soft |

**Unique:** `(conversationId, senderMemberId, clientIdempotencyKey)` where key not null  
**Index:** `(conversationId, createdAt)`

### MessageRead / ConversationReadState

| Поле | Тип | Notes |
|------|-----|-------|
| conversationId | UUID | |
| memberId | UUID | |
| lastReadMessageId / lastReadAt | | |

**Unique:** `(conversationId, memberId)`

### MessageReport

| Поле | Тип | Notes |
|------|-----|-------|
| id | UUID PK | |
| messageId | UUID FK | |
| reporterMemberId | UUID FK | |
| reason | text? | |
| createdAt | timestamptz | |

### Notification

| Поле | Тип | Notes |
|------|-----|-------|
| id | UUID PK | |
| userId | UUID FK | |
| gameId | UUID? FK | |
| type | text/enum | |
| payload | jsonb | без секретов чужих assignments |
| dedupeKey | text | unique per user |
| readAt | timestamptz? | |
| createdAt | timestamptz | |

**Unique:** `(userId, dedupeKey)`

### GameEvent

Аудит доменных событий (draw_started, draw_completed, member_joined, …). Без тел сообщений чата.

| Поле | Тип |
|------|-----|
| id | UUID PK |
| gameId | UUID FK |
| type | text |
| actorUserId | UUID? |
| payload | jsonb |
| createdAt | timestamptz |

### SchedulerLease / DrawJob (опционально)

Для идемпотентности cron: `jobKey` unique (`gameId:drawAt`), `status`, `lockedAt`.

## Правила удаления

| Сущность | Политика |
|----------|----------|
| WishlistItem | CASCADE с member |
| Messages | остаются при COMPLETED; hard delete по GDPR-процедуре |
| DrawAssignment | не удалять при complete |
| User delete | anonymize + revoke sessions; см. OQ-13 |

## Транзакционные границы (критические)

1. **Join:** check status=RECRUITING + create member (serializable / row lock on Game).
2. **Draw:** lock game → validate → insert assignments → create conversations → deactivate invites → status PREPARING → events.
3. **Reveal:** set recipientViewedAt только если assignment exists и null → then return DTO.
4. **Send message:** authZ membership + rate limit + insert + notify.
