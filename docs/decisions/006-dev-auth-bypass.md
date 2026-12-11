# ADR-006 — Local-only Dev Auth bypass

- **Status:** Accepted
- **Date:** 2026-12-11

## Context

Yandex OAuth requires registered client credentials. Local development and automated smoke checks need a way to exercise sessions before credentials exist.

## Decision

`POST /auth/dev/login` is available only when `NODE_ENV !== production` **and** `ENABLE_DEV_AUTH=true`. In production the flag is ignored and the endpoint returns 404.

## Consequences

+ Можно проверить onboarding/session/guards без Яндекс-приложения.  
− Нельзя оставлять `ENABLE_DEV_AUTH=true` на публичных стендах даже с `development`-label без необходимости.
