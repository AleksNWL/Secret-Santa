# ADR-004 — Session cookie authentication

- **Status:** Proposed
- **Date:** 2026-12-11

## Context

Яндекс ID как IdP; приложению нужна собственная сессия без хранения OAuth tokens на клиенте.

## Decision

Opaque session id в httpOnly Secure SameSite cookie; в БД хранить hash; AuthIdentity для провайдера; CSRF-стратегия под cookie model.

## Consequences

+ Токены провайдера не торчат на FE; привычная web-security модель.  
− Нужна аккуратная CSRF/CORS конфигурация для SPA на отдельном origin (или same-origin via nginx).
