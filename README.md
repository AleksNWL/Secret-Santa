# Secret Santa

Веб-платформа для организации игры «Тайный Санта»: создание игр, приглашения, пожелания, классическая жеребьёвка, секретный конверт, анонимные чаты и прогресс подарков.

## Статус

**Phase 1 — Project Foundation** завершена. Далее — Phase 2 (Auth & Profile).

## Документация

- [docs/README.md](./docs/README.md)
- Для AI-агентов: [AGENTS.md](./AGENTS.md)

## Стек

- **Frontend:** React, TypeScript, Vite, TanStack Query, Tailwind  
- **Backend:** NestJS, PostgreSQL, Prisma, REST  
- **Auth (Phase 2):** Яндекс ID  

## Быстрый старт (local)

Требования: Node 20+, pnpm 9, Docker.

```bash
cp .env.example .env
pnpm install
pnpm docker:db          # PostgreSQL на localhost:55432
pnpm db:migrate         # Prisma migrate
pnpm dev                # API :3100 + Web :5173
```

Проверка API:

```bash
curl http://localhost:3100/health
```

Полезные скрипты:

| Script | Описание |
|--------|----------|
| `pnpm dev` | API + Web |
| `pnpm typecheck` / `pnpm lint` / `pnpm build` | Проверки |
| `pnpm docker:db` | Только Postgres |
| `pnpm docker:up` | Полный compose (db + api + web) |

Порты по умолчанию выбраны так, чтобы реже конфликтовать с другими локальными сервисами: **API 3100**, **Postgres 55432**, **Web 5173**.

## Структура

```text
apps/api   NestJS + Prisma
apps/web   React + Vite
docs/      Источник истины
```

## Лицензия

TBD
