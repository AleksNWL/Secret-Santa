# Задачи

Статусы: `TODO` | `IN_PROGRESS` | `BLOCKED` | `REVIEW` | `DONE`.

Формат: компактный паспорт. Детали требований — по ссылкам, без дублирования.

---

## Phase 0 — Documentation

### DOC-001 — Product & architecture documentation pack

- **Цель:** Полный пакет docs Phase 0
- **Приоритет:** P0
- **Зависимости:** —
- **Scope:** product/, architecture/, design/, development/, decisions/, README, AGENTS, cursor rules
- **Не входит:** код приложения, зависимости, миграции
- **Критерии:** структура создана; OQ зафиксированы; roadmap+tasks есть
- **Статус:** DONE

---

## Phase 1 — Foundation (8)

### FOUNDATION-001 — Monorepo / project skeleton

- **Цель:** Создать каркас `apps/web`, `apps/api`, workspace
- **Приоритет:** P0 | **Deps:** DOC-001 approved
- **Scope:** pnpm workspace (или эквивалент), README scripts, .gitignore, env examples
- **Не входит:** бизнес-фичи, OAuth
- **Acceptance:** репозиторий открывается; web/api стартуют stub; typecheck scripts есть
- **Checks:** install, typecheck stub
- **Статус:** DONE

### FOUNDATION-002 — NestJS API bootstrap

- **Цель:** Базовый NestJS app + config validation
- **Deps:** FOUNDATION-001
- **Scope:** app module, Zod/env validation, global exception filter, logger
- **Не входит:** доменные модули
- **Acceptance:** `/health` 200; неверный env → fail fast
- **Статус:** DONE

### FOUNDATION-003 — Vite React bootstrap

- **Цель:** React+TS+Vite+Router+Tailwind skeleton
- **Deps:** FOUNDATION-001
- **Scope:** routing shell, query client provider, design tokens placeholder
- **Не входит:** финальный UI
- **Acceptance:** пустая страница рендерится; build проходит
- **Статус:** DONE

### FOUNDATION-004 — PostgreSQL + Prisma

- **Цель:** БД в Compose + Prisma init
- **Deps:** FOUNDATION-002
- **Scope:** docker postgres, prisma schema stub, migrate deploy script
- **Не входит:** полная финальная схема всех модулей сразу (можно наращивать) — **минимум User-ready path**
- **Acceptance:** migrate up на чистой БД
- **Статус:** DONE

### FOUNDATION-005 — Docker Compose dev stack

- **Цель:** One-command local stack
- **Deps:** FOUNDATION-002, FOUNDATION-003, FOUNDATION-004
- **Scope:** api, web, db services; docs in deployment.md
- **Acceptance:** `compose up` поднимает сервисы
- **Статус:** DONE

### FOUNDATION-006 — Shared API client & error UX baseline

- **Цель:** Fetch wrapper + error/toast conventions
- **Deps:** FOUNDATION-003
- **Scope:** credentials/cookies client; typed error mapping
- **Статус:** DONE

### FOUNDATION-007 — Lint / format / CI skeleton

- **Цель:** ESLint, Prettier, basic CI workflow
- **Deps:** FOUNDATION-001
- **Статус:** DONE

### FOUNDATION-008 — Prisma schema baseline for auth+games core

- **Цель:** Зафиксировать начальную схему User/AuthIdentity/Session/Game/Member/Invitation
- **Deps:** FOUNDATION-004
- **Scope:** migrations; indexes/uniques from database.md (core)
- **Не входит:** chat/draw tables (можно в следующих фазах)
- **Статус:** DONE

---

## Phase 2 — Auth & Profile (9)

### AUTH-001 — Yandex OAuth start + callback

- **Цель:** OAuth code flow с state
- **Deps:** FOUNDATION-008
- **Scope:** по актуальной доке Яндекс ID; без утечки tokens на FE
- **Acceptance:** round-trip создаёт/находит пользователя
- **Статус:** DONE

### AUTH-002 — AuthIdentity + User provisioning

- **Deps:** AUTH-001
- **Acceptance:** provider+providerUserId unique; internal UUID
- **Статус:** DONE

### AUTH-003 — Session cookies

- **Deps:** AUTH-002
- **Scope:** httpOnly Secure session; hash at rest; expiry; logout
- **Статус:** DONE

### AUTH-004 — Auth guards + /users/me

- **Deps:** AUTH-003
- **Статус:** DONE

### AUTH-005 — Onboarding API + UI

- **Deps:** AUTH-004
- **Acceptance:** без onboarding нельзя на /games
- **Статус:** DONE

### AUTH-006 — Profile view/edit + avatar policy

- **Deps:** AUTH-005; OQ-16
- **Статус:** DONE

### AUTH-007 — Protected routes + auth pages

- **Deps:** AUTH-005
- **Статус:** DONE

### AUTH-008 — Invite return_to continuity

- **Deps:** AUTH-001, AUTH-007
- **Acceptance:** после OAuth возврат на /join/:token без повторного кода
- **Статус:** DONE

### AUTH-009 — Logout + account deletion skeleton

- **Deps:** AUTH-003; OQ-13 partial OK with documented limits
- **Статус:** DONE

---

## Phase 3 — Games & Invitations (11)

### GAME-001 — Create game API

- **Deps:** AUTH-004, FOUNDATION-008; OQ-01, OQ-18
- **Scope:** validation dates/budget; org member rules
- **Статус:** DONE

### GAME-002 — Create game wizard UI

- **Deps:** GAME-001
- **Статус:** DONE

### GAME-003 — Games list API + home UI

- **Deps:** GAME-001
- **Acceptance:** empty + list states
- **Статус:** DONE

### INVITE-001 — Invitation generate (code+token)

- **Deps:** GAME-001
- **Статус:** DONE

### INVITE-002 — Preview + join by token/code API

- **Deps:** INVITE-001
- **Acceptance:** unique membership; inactive/cancelled/completed rejected
- **Статус:** DONE

### INVITE-003 — Join UI + share controls

- **Deps:** INVITE-002, AUTH-008
- **Статус:** DONE

### GAME-004 — Game hub (RECRUITING)

- **Deps:** GAME-003, INVITE-003
- **Статус:** DONE

### MEMBER-001 — Members list API/UI

- **Deps:** INVITE-002
- **Статус:** DONE

### MEMBER-002 — Org remove member + leave before draw

- **Deps:** MEMBER-001
- **Статус:** DONE

### GAME-005 — Org manage basic panel

- **Deps:** MEMBER-001, INVITE-001
- **Scope:** counts, invite copy, remove, link to settings
- **Не входит:** draw start (Phase 5), full gift progress
- **Статус:** DONE

### GAME-006 — Game settings edit (RECRUITING)

- **Deps:** GAME-001
- **Статус:** DONE

---

## Phase 4 — Wishes (6)

### WISH-001 — Wishes upsert API

- **Deps:** MEMBER-001; OQ-02, OQ-03
- **Статус:** DONE

### WISH-002 — Wishlist items CRUD API

- **Deps:** WISH-001
- **Статус:** DONE

### WISH-003 — Wishes + wishlist UI

- **Deps:** WISH-002
- **Статус:** DONE

### WISH-004 — Completion indicators on hub/manage

- **Deps:** WISH-001
- **Статус:** DONE

### WISH-005 — Post-draw wishes edit + notify hook

- **Deps:** WISH-003, NOTIFY-001 (может быть stub event)
- **Статус:** DONE

### WISH-006 — Recipient wishes read API (gated)

- **Deps:** WISH-001, RECIPIENT-001
- **Статус:** DONE

---

## Phase 5 — Draw (8)

### DRAW-001 — Derangement pure function + unit tests

- **Deps:** FOUNDATION-002
- **Acceptance:** crypto RNG; properties tested
- **Статус:** DONE

### DRAW-002 — Draw schema (assignments) + constraints

- **Deps:** FOUNDATION-008
- **Статус:** DONE

### DRAW-003 — startDraw transaction service

- **Deps:** DRAW-001, DRAW-002; OQ-04
- **Acceptance:** atomic; parallel-safe; invites off; status PREPARING
- **Статус:** DONE

### DRAW-004 — Manual start API + org UI confirm

- **Deps:** DRAW-003, GAME-005
- **Статус:** DONE

### DRAW-005 — Scheduler auto draw + n<3 handling

- **Deps:** DRAW-003
- **Статус:** DONE

### DRAW-006 — Hub state DRAWING/PREPARING without leaks

- **Deps:** DRAW-003
- **Acceptance:** API hub не отдаёт recipient
- **Статус:** DONE

### DRAW-007 — Draw integration tests (concurrency/idempotency)

- **Deps:** DRAW-003
- **Статус:** DONE

### DRAW-008 — Draw result notifications

- **Deps:** DRAW-003, NOTIFY-001
- **Статус:** DONE
- **Note:** in-app `Notification` rows (`DRAW_COMPLETED` / `DRAW_FAILED_NOT_ENOUGH_MEMBERS`); UI center — Phase 8

---

## Phase 6 — Recipient & Gifts (7)

### RECIPIENT-001 — Reveal API (no leak before)

- **Deps:** DRAW-003
- **Acceptance:** tests that pre-reveal responses omit identity
- **Статус:** DONE

### RECIPIENT-002 — Envelope UI + motion/reduced-motion

- **Deps:** RECIPIENT-001
- **Статус:** DONE

### RECIPIENT-003 — Recipient profile + wishes view

- **Deps:** RECIPIENT-001, WISH-006
- **Статус:** DONE

### GIFT-001 — Gift timestamps API transitions

- **Deps:** DRAW-003; OQ-07
- **Статус:** DONE

### GIFT-002 — Gift progress UI on hub

- **Deps:** GIFT-001
- **Статус:** DONE

### GIFT-003 — Org progress aggregates (no assignment graph)

- **Deps:** GIFT-001
- **Статус:** DONE

### GIFT-004 — Withdraw-after-draw policy implementation

- **Deps:** OQ-06 decided; MEMBER-002
- **Статус:** DONE

---

## Phase 7 — Chat (9)

### CHAT-001 — Conversation model + create on draw

- **Deps:** DRAW-003
- **Статус:** DONE
- **Note:** Conversation shell создаётся в draw tx (Phase 5); Phase 7 добавил Message / ReadState / Report

### CHAT-002 — List conversations with anonymity rules

- **Deps:** CHAT-001, RECIPIENT-001
- **Статус:** DONE

### CHAT-003 — Messages REST + idempotency

- **Deps:** CHAT-002
- **Статус:** DONE

### CHAT-004 — Unread + read receipts state

- **Deps:** CHAT-003
- **Статус:** DONE

### CHAT-005 — Chat UI (list + thread)

- **Deps:** CHAT-004
- **Статус:** DONE

### CHAT-006 — Realtime gateway

- **Deps:** CHAT-003; OQ-17
- **Статус:** DONE

### CHAT-007 — Mutual pair isolation tests

- **Deps:** CHAT-002
- **Статус:** DONE

### CHAT-008 — Rate limit + report message

- **Deps:** CHAT-003
- **Статус:** DONE

### CHAT-009 — New message notifications

- **Deps:** CHAT-003, NOTIFY-001
- **Статус:** DONE
- **Note:** in-app `CHAT_MESSAGE` rows без identity дарителя; UI center — Phase 8

---

## Phase 8 — Notifications & Lifecycle (8)

### NOTIFY-001 — Notifications schema + CRUD API

- **Deps:** AUTH-004
- **Статус:** DONE

### NOTIFY-002 — Notification center UI + badge

- **Deps:** NOTIFY-001
- **Статус:** DONE

### NOTIFY-003 — Reminder jobs (draw/gift/exchange)

- **Deps:** NOTIFY-001, scheduler
- **Статус:** DONE

### LIFE-001 — PREPARING → EXCHANGE transition

- **Deps:** OQ-08; DRAW-003
- **Статус:** DONE

### LIFE-002 — Complete + archive

- **Deps:** OQ-10; LIFE-001
- **Статус:** DONE

### LIFE-003 — Cancel flows

- **Deps:** OQ-09
- **Статус:** DONE

### LIFE-004 — Org reminders

- **Deps:** NOTIFY-001, GAME-005
- **Статус:** DONE

### LIFE-005 — End-to-end lifecycle smoke

- **Deps:** LIFE-002, CHAT-005, RECIPIENT-002
- **Статус:** DONE

---

## Phase 9 — Polish & Release (8)

### RELEASE-001 — Visual concept ADR + tokens

- **Deps:** design approval
- **Статус:** DONE

### RELEASE-002 — UI polish critical screens

- **Deps:** RELEASE-001
- **Статус:** DONE

### RELEASE-003 — Motion pass (envelope, badges)

- **Deps:** RELEASE-001
- **Статус:** DONE

### RELEASE-004 — A11y + responsive audit

- **Статус:** DONE

### RELEASE-005 — Security review pass

- **Deps:** testing-strategy checklist
- **Статус:** DONE

### RELEASE-006 — Production compose / nginx / env

- **Статус:** DONE

### RELEASE-007 — Legal pages stub (if OQ-19)

- **Статус:** DONE

### RELEASE-008 — Launch checklist + smoke on prod-like

- **Deps:** RELEASE-006
- **Статус:** DONE

---

## Phase 10 — Full Product Redesign

Детали, acceptance и зависимости: [../design/redesign-roadmap.md](../design/redesign-roadmap.md).  
Прогресс: [../design/redesign-progress.md](../design/redesign-progress.md).

### RD-AUDIT-001 — Design audit

- **Статус:** DONE

### RD-ART-001 — Art direction (3 concepts + recommendation)

- **Статус:** DONE

### RD-DS-001 — ADR-008 + semantic tokens

- **Deps:** approve RD-ART-001
- **Статус:** DONE

### RD-DS-002 — Typography + spacing

- **Deps:** RD-DS-001
- **Статус:** DONE

### RD-DS-003 — Core primitives

- **Deps:** RD-DS-002
- **Статус:** DONE

### RD-DS-004 — Navigation shell

- **Deps:** RD-DS-003
- **Статус:** DONE

### RD-DS-005 — Brand SVG kit

- **Deps:** RD-DS-001
- **Статус:** DONE

### RD-DS-006 — Dev design-system preview

- **Deps:** RD-DS-003
- **Статус:** DONE

### RD-KEY-001 — Auth redesign

- **Deps:** RD-DS-004
- **Статус:** DONE

### RD-KEY-002 — Home empty + list

- **Deps:** RD-DS-004
- **Статус:** DONE

### RD-KEY-003 — Game hub stage-aware

- **Deps:** RD-KEY-002
- **Статус:** DONE

### RD-KEY-004 — Recipient reveal

- **Deps:** RD-DS-005, RD-KEY-003
- **Статус:** DONE

### RD-ALL-001 … RD-ALL-007 — Remaining screens (groups)

- **Deps:** approve key screens
- **Статус:** DONE

### RD-MOTION-001 … RD-MOTION-003 — Motion & polish

- **Статус:** DONE

### RD-QA-001 … RD-QA-003 — Final audit

- **Статус:** DONE

---

### RD-HOLIDAY-001 — Новогодняя атмосфера, loader, формы и кнопки

- **Цель:** усилить новогодний дизайн по запросу владельца от 2026-12-11.
- **Deps:** Phase 10 DONE; новых продуктовых зависимостей и блокирующих OQ нет.
- **Scope:** снег с выключателем, статичные украшения, общий gift-loader для loading states, центрирование форм и новые кнопки.
- **Acceptance:** light/dark и mobile/desktop; снег не блокирует UI, выбор сохраняется; reduced-motion отключает снег и анимации; loader подключён к реальным загрузкам; формы занимают центр своей контентной области.
- **Checks:** web typecheck, lint, build; визуальная проверка ключевых состояний.
- **Статус:** REVIEW
- **Проверено:** web typecheck/lint/build и `git diff --check`; `/join` light/dark, 390px без overflow, desktop 1440px центр формы = центр main; gift-loader на dev-preview; снег и сохранение после reload.
- **Ограничение:** API недоступен из браузера (`Failed to fetch`); финальная визуальная проверка auth/home и форм с авторизацией остаётся открытой. Reduced-motion проверен по реализации, без переключения системной настройки.

### RD-HOLIDAY-002 — Ёлка вместо seal

- **Scope:** заменить иконку seal на tree во всём UI и dev-preview.
- **Deps:** общий BrandIcon kit; блокирующих OQ нет.
- **Acceptance:** ёлка с игрушками и звездой отображается вместо seal; все вызовы обновлены; ceremony не меняется.
- **Checks:** TypeScript + production build, lint; визуальный просмотр tree в dev-preview — пройдены.
- **Статус:** DONE

### RD-HOLIDAY-003 — Проверка иконок и настройка снега

- **Scope:** проверить восемь brand icons в light/dark, исправить узнаваемость и tone-варианты; перенести управление снегом в настройки профиля.
- **Deps:** RD-HOLIDAY-002; блокирующих OQ нет.
- **Acceptance:** маска с видимыми прорезями в обеих темах, бант узнаваем, tree учитывает tone, снежинка симметрична; preview содержит описания и размеры 40/24/16; плавающая плашка удалена; настройка сразу меняет snowfall и сохраняется; reduced-motion сохраняет приоритет.
- **Уточнение владельца:** скрыть визуальные scrollbars, сохранив обычную прокрутку страницы и вложенных контейнеров.
- **Checks:** web TypeScript/build и lint прошли; все восемь иконок просмотрены в light/dark (40/24/16px); toggle + reload и Space работают, DOM-частицы переключаются 32 → 0 → 32; 390px без overflow; scrollbar скрыт, PageUp меняет scrollTop.
- **Статус:** DONE
- **Ограничение:** настройка визуально проверена через тот же компонент в dev-preview; маршрут профиля за auth gate остаётся частью открытого RD-HOLIDAY-001 review. Reduced-motion проверен по коду.

## Сводка количества

| Phase          | Prefix             |                     Count |
| -------------- | ------------------ | ------------------------: |
| 0              | DOC                |                         1 |
| 1              | FOUNDATION         |                         8 |
| 2              | AUTH               |                         9 |
| 3              | GAME/INVITE/MEMBER |                        11 |
| 4              | WISH               |                         6 |
| 5              | DRAW               |                         8 |
| 6              | RECIPIENT/GIFT     |                         7 |
| 7              | CHAT               |                         9 |
| 8              | NOTIFY/LIFE        |                         8 |
| 9              | RELEASE            |                         8 |
| 10             | RD-*               | 22 (см. redesign-roadmap) |
| **Total MVP**  |                    |                    **75** |
| **+ Redesign** |                    |                   **~97** |

### INVITE-FIX-001 — Проверка ссылки и преждевременного создания
- **Статус:** REVIEW
- Исправлены сохранение приглашения при переходе через auth, ветка повторной авторизации по коду и предотвращена повторная отправка формы при переходе к шагу бюджета.
- Web build и lint прошли. Продакшен и реальный OAuth/join не проверены; требуется сквозная проверка с отдельным участником. Конфигурация WEB_ORIGIN прода не проверена.

### INVITE-FIX-002 — Возврат из Telegram и удаление аккаунта
- **Статус:** REVIEW
- Проверить на стенде вход по приглашению для нового и существующего участника, отказ OAuth, переход в другой браузер, отмену и подтверждение удаления на тестовом профиле. OQ-13 остаётся открытым.

### RD-AUDIT-004 — Аудит интерфейса действующей игры
- **Статус:** REVIEW (17.12.2026)
- Основа — RD-HOLIDAY-003, ADR-008 и OQ-07. Блокирующих вопросов для анализа нет.
- Критерии — описать текущие этапы, риски, визуальное направление и проверки без изменения приложения или данных. [Предложения](../design/cheeky-santa-ux-audit.md) на согласовании.

### RD-CONCEPT-005 — Сравнение концепций обзора
- **Статус:** REVIEW. Основа — RD-AUDIT-004. Блокирующих OQ для макетов нет.
- [Автономное демо](../design/cheeky-santa.html) — три оформления, три этапа, две темы. Без API. Визуальная проверка на 320, 390 и 1280 px остаётся открытой.

### RD-FOREST-006 — Северный лес и вишлист
- **Статус:** REVIEW. Основа — RD-CONCEPT-005, OQ-07, BR-GIFT, BR-CHAT. Решение по OQ-13 не меняется.
- Общие стили, лесная сцена, обзор, две независимые группы отметок, отдельные пожелания и ограничения, карточки с фото и резервным состоянием. Без новых API или миграций.
- Web build и lint прошли. На вымышленных данных проверены рендер этапов, закрытый конверт, четыре сочетания отметок, ссылки и таймер. Перед выпуском проверить мобильную и десктопную вёрстку, Telegram, подтверждение и отмену, доступность фото и CSP на стенде.
