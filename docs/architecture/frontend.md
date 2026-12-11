# Frontend-архитектура

## Структура проекта (предложение)

Практичный feature-oriented layout **без** избыточного формализма FSD:

```text
apps/web/   (или /frontend)
  src/
    app/                 # providers, router, layouts
    pages/               # route-level screens
    features/            # auth, games, invites, wishes, draw, recipient, chat, notifications
    entities/            # types + mappers for domain entities (optional thin layer)
    shared/
      api/               # fetch client, query keys
      ui/                # design-system primitives
      lib/               # dates, share, cn
      config/
      styles/            # tokens, tailwind
```

Монорепо (`apps/web`, `apps/api`, `packages/shared`) — желательно с Phase 1, но допустим и polyrepo folders `frontend/` + `backend/` на старте. Рекомендация: **pnpm workspace** с `apps/web`, `apps/api`.

## Server state vs client state

| Данные | Хранилище |
|--------|-----------|
| Игры, wishes, chats, notifications | TanStack Query |
| Session user (me) | Query + httpOnly cookie session |
| Invite return context | sessionStorage / ephemeral store |
| UI (modals, wizard step) | Local component state / минимальный Zustand |

**Запрещено** дублировать списки игр в Zustand «на всякий случай».

## Маршруты (оптимизированный набор)

Не каждый пункт черновика = отдельная страница.

| Route | Назначение |
|-------|------------|
| `/` | Redirect → `/games` или landing-entry |
| `/auth` | Старт OAuth / callback handling UI |
| `/onboarding` | Имя + аватар |
| `/games` | Home / список игр |
| `/games/create` | Wizard создания |
| `/join` | Ввод кода |
| `/join/:token` | Deep link приглашения |
| `/games/:id` | Хаб игры (этап, countdown, CTA) |
| `/games/:id/wishes` | Анкета + wishlist |
| `/games/:id/recipient` | Конверт / получатель |
| `/games/:id/chats` | Список чатов игры |
| `/games/:id/chats/:chatId` | Диалог |
| `/games/:id/manage` | Панель организатора |
| `/games/:id/settings` | Настройки (org) |
| `/notifications` | Центр уведомлений |
| `/profile` | Профиль |
| `/profile/settings` | Сессии, logout, delete |

**Встроено в хаб / sheets (не отдельные pages):** invite share, draw confirm, gift status actions, results archive view.

Опционально позже: `/chats` как глобальный inbox — если UX потребует; иначе достаточно per-game + notification deep links.

## Обязательные UX-состояния

Каждый data-экран: `loading`, `empty`, `error`, `success`. Protected routes + onboarding gate. `prefers-reduced-motion`. Keyboard navigation для ключевых flows.

## Связанные документы

- [../design/screen-map.md](../design/screen-map.md)
- [api-contracts.md](./api-contracts.md)
