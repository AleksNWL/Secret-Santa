# Secret Santa

Веб-платформа для организации игры «Тайный Санта»: создание игр, приглашения, пожелания, классическая жеребьёвка, секретный конверт, анонимные чаты и прогресс подарков.

## Статус

**MVP Phase 0–9 завершены** (product → polish). См. [docs/development/progress.md](./docs/development/progress.md).

## Документация

- [docs/README.md](./docs/README.md)
- Для AI-агентов: [AGENTS.md](./AGENTS.md)
- Launch: [docs/development/launch-checklist.md](./docs/development/launch-checklist.md)

## Стек

- **Frontend:** React, TypeScript, Vite, TanStack Query, Tailwind  
- **Backend:** NestJS, PostgreSQL, Prisma, REST, Socket.IO  
- **Auth:** Яндекс ID  

## Быстрый старт (local)

Требования: Node 20+, pnpm 9, Docker.

```bash
cp .env.example .env
pnpm install
pnpm docker:db          # PostgreSQL на localhost:55432
pnpm db:migrate         # Prisma migrate
pnpm dev                # API :3100 + Web :5173
```

Локальный вход без Яндекс: `ENABLE_DEV_AUTH=true` и `VITE_ENABLE_DEV_AUTH=true`.

Яндекс OAuth: `YANDEX_CLIENT_ID/SECRET` и Redirect URI  
`http://localhost:3100/auth/yandex/callback` (на проде — публичный API callback).

## Production (пример santa.visitly.org)

Рекомендуется split hosts: web `santa.visitly.org`, API `api.santa.visitly.org` (иначе SPA и REST делят `/games`).

```bash
# заполнить .env (COOKIE_SECURE, Yandex redirect на api.*, WEB_ORIGIN, secrets…)
pnpm docker:prod
pnpm smoke:prod-like https://santa.visitly.org https://api.santa.visitly.org
```

Nginx: [deploy/nginx.santa.conf](./deploy/nginx.santa.conf). Чеклист: [docs/development/launch-checklist.md](./docs/development/launch-checklist.md).

## Проверки

```bash
pnpm typecheck && pnpm lint && pnpm build && pnpm test
curl http://localhost:3100/health
```

| Script | Описание |
|--------|----------|
| `pnpm dev` | API + Web |
| `pnpm docker:db` | Только Postgres |
| `pnpm docker:prod` | Prod-like compose + proxy |
| `pnpm smoke:prod-like` | Базовый smoke |

Порты local: **API 3100**, **Postgres 55432**, **Web 5173**.

## Структура

```text
apps/api   NestJS + Prisma
apps/web   React + Vite
deploy/    Nginx prod template
docs/      Источник истины
```
