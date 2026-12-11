# Progress

**Обновлено:** 2026-12-11  
**Текущая фаза:** Phase 2 — Auth & Profile  
**Статус фазы:** DONE

## Сводка

| Phase | Статус | Задачи DONE / всего |
|-------|--------|---------------------|
| 0 Product & Architecture | DONE | 1 / 1 |
| 1 Foundation | DONE | 8 / 8 |
| 2 Auth & Profile | DONE | 9 / 9 |
| 3 Games & Invitations | TODO | 0 / 11 |
| 4 Wishes | TODO | 0 / 6 |
| 5 Draw | TODO | 0 / 8 |
| 6 Recipient & Gifts | TODO | 0 / 7 |
| 7 Chat | TODO | 0 / 9 |
| 8 Notifications & Lifecycle | TODO | 0 / 8 |
| 9 Polish & Release | TODO | 0 / 8 |

## Сейчас

- Яндекс ID OAuth: authorize + callback, `state`, PKCE S256, tokens только на backend.
- `AuthIdentity` + внутренний `User`, session cookie `ss_session` (hash in DB).
- Guards: session + onboarded; `/users/me`, onboarding, profile, logout, logout-all, delete.
- Web: `/auth`, `/onboarding`, `/games`, `/profile`, `/profile/settings`, `/join`, `/join/:token`.
- Invite continuity: `return_to` + sessionStorage; OAuth `return_to` query.
- Local `ENABLE_DEV_AUTH` bypass (ADR-006).

## Проверки Phase 2

- `pnpm typecheck` / `lint` / `build` — OK
- Dev login → me → onboarding → profile patch → logout → 401 — OK
- Delete account → 401 — OK
- Yandex start without credentials → controlled 500 «not configured»

## Известные ограничения

- Для реального Яндекс-логина нужно заполнить `YANDEX_*` в `.env` и зарегистрировать Redirect URI.
- OQ-13: удаление аккаунта — skeleton (анонимизация + revoke sessions), без блокировки/передачи org-игр.
- OQ-16: аватар из Яндекс + ручной URL; S3 upload ещё нет.
- OQ-14: принят default A (мультисессии + logout-all).
- Invite preview/join API — Phase 3; сейчас только сохранение `return_to`.

## Следующая задача

**`GAME-001` — Create game API** (старт Phase 3) после подтверждения.
