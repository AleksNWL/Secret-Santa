# ADR-001 — Технологический стек MVP

- **Status:** Proposed
- **Date:** 2026-12-11

## Context

Нужен fullstack стек для OAuth, транзакционной жеребьёвки, in-app уведомлений и опционального realtime-чата без микросервисной сложности.

## Decision

- Frontend: React, TypeScript, Vite, React Router, TanStack Query, RHF+Zod, Tailwind, Motion, Radix/shadcn по необходимости, Zustand минимально.
- Backend: NestJS, PostgreSQL, Prisma, REST, Nest Schedule, Socket.IO (рекомендация).
- Infra: Docker Compose, Nginx, env configs, S3-compatible при аватарах.

## Consequences

+ Быстрый вертикальный delivery, сильная типизация, достаточная целостность данных.  
− При горизонтальном масштабировании scheduler/WS потребуют доработки (осознанно отложено).
