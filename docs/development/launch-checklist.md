# Launch checklist (MVP)

Целевой хост: `https://santa.visitly.org` (пример).

## Pre-deploy

- [ ] DNS A/AAAA → сервер
- [ ] TLS (Let's Encrypt / Cloudflare)
- [ ] `.env` prod: сильный `SESSION_SECRET`, `COOKIE_SECURE=true`, `NODE_ENV=production`
- [ ] `ENABLE_DEV_AUTH=false`, `VITE_ENABLE_DEV_AUTH=false`
- [ ] DNS: `santa.visitly.org` (web) + `api.santa.visitly.org` (API) — пути `/games` не пересекаются
- [ ] Yandex OAuth: Client ID/Secret; Redirect URI = `https://api.santa.visitly.org/auth/yandex/callback`
- [ ] Suggest Hostname в Яндекс: `santa.visitly.org`
- [ ] `WEB_ORIGIN=https://santa.visitly.org`
- [ ] `VITE_API_BASE_URL=https://api.santa.visitly.org`
- [ ] CORS: API `WEB_ORIGIN` = web origin; cookies `Secure` + SameSite на HTTPS
- [ ] Postgres volume + backup plan
- [ ] `pnpm typecheck && pnpm lint && pnpm build && pnpm test`

## Deploy

**На VPS с Visitly** (общий `:80/:443` — не поднимать свой proxy):

```bash
cp .env.example .env   # prod: NODE_ENV=production, WEB_ORIGIN, Yandex, VITE_*
docker compose -f docker-compose.vps.yml up -d --build
# drop-in: deploy/nginx.santa.visitly-dropin.conf → visitly_nginx conf.d/santa.conf
# TLS: dedicated cert santa.visitly.org (+ api.santa.visitly.org), webroot ACME
```

**Standalone** (свободные 80/443):

```bash
docker compose -f docker-compose.prod.yml up -d --build
# или: compose без proxy + deploy/nginx.santa.conf
```

## Smoke (prod-like)

```bash
./scripts/smoke-prod-like.sh https://santa.visitly.org https://api.santa.visitly.org
```

Минимум вручную:

1. Health API  
2. Auth Yandex → onboarding  
3. Create game → invite → join (2+ users)  
4. Draw → reveal → chat message  
5. Gift mark → exchange → complete  
6. Notifications badge / mark read  
7. Privacy/Terms pages открываются  

## Rollback

- Предыдущий image tag / compose down + restore DB dump  
- Не `migrate down` без явного плана
