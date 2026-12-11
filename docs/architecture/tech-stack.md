# Технологический стек

## Утверждаемое предложение для MVP

Оценка применимости: стек закрывает OAuth, CRUD игр, транзакционную жеребьёвку, realtime-чат и scheduler без избыточной инфраструктуры.

### Frontend

| Технология | Роль | Обоснование |
|------------|------|-------------|
| React + TypeScript | UI | Обязательно; экосистема и найм |
| Vite | Build / dev | Быстрый DX |
| React Router | Маршрутизация | Protected routes, invite deep links |
| TanStack Query | Server state | Кэш, инвалидации, retries |
| React Hook Form + Zod | Формы / валидация | Согласованность с API schemas |
| Zustand | Минимальный client state | Только UI/session ephemeral (invite context), не дублировать server state |
| Tailwind CSS + CSS Variables | Стили / токены | Быстрая адаптивность; дизайн-токены |
| Motion | Анимации | Конверт и микро-interactions; уважать reduced-motion |
| Radix / shadcn/ui | A11y primitives | По необходимости, не «весь UI на карточках» |

### Backend

| Технология | Роль | Обоснование |
|------------|------|-------------|
| NestJS + TypeScript | API | Модульный монолит, DI, guards |
| PostgreSQL | БД | Целостность, constraints, транзакции |
| Prisma | ORM | DX + миграции; **не** = публичный DTO |
| REST | Основной API | Прозрачные контракты |
| Socket.IO | Chat / events | Рекомендация (OQ-17); REST остаётся SoT |
| NestJS Schedule | Cron / intervals | drawAt, reminders, exchange transition |
| node:crypto | RNG жеребьёвки | Не Math.random |

### Infrastructure

| Технология | Роль |
|------------|------|
| Docker Compose | Local / simple deploy |
| Nginx | Reverse proxy, TLS, static |
| Env configs | dev / prod разделение |
| S3-compatible | Аватары (если OQ-16 = upload) |

### Явно не используем в MVP

Микросервисы, K8s, Kafka, обязательный Redis/BullMQ, GraphQL (без необходимости).

## Решение

Стек принимается как **рекомендованный baseline**. Фиксация ADR: [../decisions/001-tech-stack.md](../decisions/001-tech-stack.md).
