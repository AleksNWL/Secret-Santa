# Backend-архитектура

## Модули и ответственность

| Модуль | Ответственность | Зависит от |
|--------|-----------------|------------|
| `AuthModule` | OAuth Yandex, sessions, guards | Users |
| `UsersModule` | Профиль, onboarding, удаление аккаунта | — |
| `GamesModule` | CRUD игры, настройки, lifecycle transitions | Members, Invitations |
| `GameMembersModule` | Участие, роли, gift timestamps, withdraw | Games, Users |
| `InvitationsModule` | Коды/токены, preview, join | Games, Members |
| `WishesModule` | Анкета + wishlist items | Members |
| `DrawModule` | Алгоритм, транзакции, manual/auto start | Games, Members, Notifications |
| `ChatModule` | Conversations, messages, reports, WS gateway | Draw, Members |
| `NotificationsModule` | In-app notifications | Users, Games |
| `SchedulerModule` | Cron jobs → Draw / Games / Notifications | Draw, Games, Notifications |

## Правила зависимостей

- Контроллеры тонкие; бизнес-логика в сервисах.
- `DrawModule` не импортирует `ChatModule` напрямую для создания чатов предпочтительно через доменное событие/сервисный метод в том же транзакционном use-case (избежать циклов).
- Prisma models ≠ API DTO: явный mapping.
- Циклические module imports — только через `forwardRef` при крайней необходимости; лучше вынести shared domain service.

## Слои

```text
Controller / Gateway
        ↓
   Application Service (use-case)
        ↓
   Domain rules + Prisma transaction
        ↓
   PostgreSQL
```

## Обработка ошибок

Единый exception filter: доменные ошибки → стабильные HTTP codes + machine-readable `code`.

Примеры кодов: `INVITE_INACTIVE`, `DRAW_ALREADY_DONE`, `DRAW_NOT_ENOUGH_MEMBERS`, `RECIPIENT_NOT_REVEALED`, `FORBIDDEN_MEMBERSHIP`.

## Конфигурация

`@nestjs/config` + Zod validation env schema при старте. Секреты только из env.

## Подробности

- [authentication.md](./authentication.md)
- [api-contracts.md](./api-contracts.md)
- [draw-algorithm.md](./draw-algorithm.md)
- [chat.md](./chat.md)
- [scheduler.md](./scheduler.md)
- [notifications.md](./notifications.md)
