# Roadmap

Этапы оптимизированы под **вертикальные срезы** (E2E), а не «весь backend → весь frontend».

## Phase 0 — Product & Architecture

Статус: **DONE**.

- Требования, scope, бизнес-правила, lifecycle
- Архитектура, БД, API, security, draw, chat
- UX map, roadmap, tasks, Cursor rules

**Exit:** документация утверждена; OQ остаются OPEN с recommended defaults.

## Phase 1 — Project Foundation

Статус: **DONE**.

Монорепо/папки, Vite React, NestJS, Postgres, Prisma, Docker Compose, env, error handling, CI lint/typecheck skeleton.

**E2E slice:** `GET /health` + пустой web shell.

## Phase 2 — Authentication & Profile

Статус: **DONE**.

Yandex ID, AuthIdentity, sessions, onboarding, profile, protected routes, logout/delete skeleton.

**E2E:** войти → onboarding → увидеть пустую главную.

## Phase 3 — Games & Invitations

Статус: **DONE**.

Create game wizard, list, invite link/code, join (+ invite continuity), members list, basic org panel, leave/remove before draw.

**E2E:** создать игру → поделиться → второй пользователь вступает.

## Phase 4 — Wishes & Wishlist

Статус: **DONE**.

Анкета, wishlist CRUD, hub indicators заполненности.

**E2E:** оба участника сохраняют wishes.

## Phase 5 — Draw Engine

Алгоритм, manual start, scheduler auto, integrity, notifications hook for draw result.

**E2E:** 3+ участников → ручной draw → статус PREPARING (без утечки recipient).

## Phase 6 — Recipient & Gift Progress

Envelope reveal, recipient wishes, gift timestamps, org progress aggregates.

**E2E:** reveal → видеть wishes → отметить gift selected/ready.

## Phase 7 — Anonymous Chat

Conversations, messages, unread, WS/realtime, anonymity, mutual pairs, report.

**E2E:** сообщение Санта→получатель без раскрытия; после reveal — чат с получателем.

## Phase 8 — Notifications & Lifecycle

In-app center, reminders, exchange/complete/cancel transitions, archive.

**E2E:** полный путь до COMPLETED + архив.

## Phase 9 — Product Polish & Release

Статус: **DONE**.

Visual polish, motion, a11y, security pass, prod config, deploy.

**Exit:** production-ready MVP.

## Phase 10 — Full Product Redesign (Cheeky Santa)

Статус: **IN PROGRESS** (Phase 0–1 docs; gate на approve).

Полный редизайн frontend без смены API/бизнес-логики.  
Источник задач: [../design/redesign-roadmap.md](../design/redesign-roadmap.md).

```text
Audit → Art Direction → [APPROVE] → Design System → Key Screens → [APPROVE]
  → Remaining screens → Motion → Final QA
```

## Зависимости фаз

```text
0 → 1 → 2 → 3 → 4 → 5 → 6 → 7 → 8 → 9 → 10 (redesign)
                 ↘︎ (wishes можно частично параллелить с org UI внутри 3–4)
```

Chat (7) зависит от Draw (5) и Reveal rules (6).  
Scheduler reminders плотно в 5 и 8.
