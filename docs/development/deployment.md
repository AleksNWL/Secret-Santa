# Deployment (предварительно)

## Окружения

| Env | Назначение |
|-----|------------|
| development | Docker Compose: api, web, postgres, (minio optional) |
| production | Compose или VM: nginx + api + postgres + object storage |

## Принципы

- Секреты только через env / secret store
- Раздельные конфиги
- Миграции Prisma в release pipeline
- Одна реплика API в MVP (scheduler)
- Healthcheck endpoints
- HTTPS termination на nginx

## Не в MVP

Kubernetes, сложный service mesh, обязательный Redis.

Детальный runbook — в Phase 9 (RELEASE задачи).
