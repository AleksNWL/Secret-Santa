# Deployment

## Окружения

| Env | Назначение |
|-----|------------|
| development | `docker-compose.dev.yml` (Postgres) + `pnpm dev` на хосте |
| full local compose | `docker compose up` — db + api + web |
| production | Compose или VM: nginx + api + postgres (+ object storage later) |

## Local ports (default)

| Service | Host port |
|---------|-----------|
| Web (Vite) | 5173 |
| API | 3100 |
| PostgreSQL | 55432 |

Причины нестандартных портов API/DB: уменьшить конфликты с другими локальными проектами. Меняются через `.env`.

## Dev workflow

```bash
cp .env.example .env
pnpm install
pnpm docker:db
pnpm db:migrate
pnpm dev
```

Health: `GET http://localhost:3100/health`

## Full compose

```bash
cp .env.example .env
pnpm docker:up
```

API container внутри слушает `3000`, наружу пробрасывается `API_PORT` (по умолчанию 3100).

## Принципы

- Секреты только через env / secret store
- Раздельные конфиги
- Миграции Prisma в старте контейнера API (`prisma migrate deploy`)
- Одна реплика API в MVP (scheduler later)
- HTTPS termination на nginx в production

## VPS рядом с Visitly (рекомендуемый prod)

На `80.93.61.241` порты **80/443** уже заняты `visitly_nginx`. Не поднимай `docker-compose.prod.yml` с сервисом `proxy`.

```bash
# /opt/secret-santa
cp .env.example .env   # NODE_ENV=production, WEB_ORIGIN, Yandex, VITE_*
docker compose -f docker-compose.vps.yml up -d --build
```

- Контейнеры `secret-santa-api` / `secret-santa-web` в сети `visitly_public`.
- Drop-in: `deploy/nginx.santa.visitly-dropin.conf` → `/opt/visitly/nginx/santa.conf`, mount в Visitly compose как `smartcity.conf`.
- TLS: отдельный cert `santa.visitly.org` (+ `api.santa.visitly.org`) через webroot ACME — не `--expand` общий `visitly.ru`, если в SAN есть NXDOMAIN-хосты.

См. [launch-checklist.md](./launch-checklist.md).

## Не в MVP

Kubernetes, сложный service mesh, обязательный Redis.

Детальный production runbook — в Phase 9 (`RELEASE-*`).
