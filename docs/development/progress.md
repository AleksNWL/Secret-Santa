# Progress

**Обновлено:** 2026-12-11  
**Текущая фаза:** Phase 9 — Polish & Release  
**Статус фазы:** DONE

## Сводка

| Phase | Статус | Задачи DONE / всего |
|-------|--------|---------------------|
| 0 Product & Architecture | DONE | 1 / 1 |
| 1 Foundation | DONE | 8 / 8 |
| 2 Auth & Profile | DONE | 9 / 9 |
| 3 Games & Invitations | DONE | 11 / 11 |
| 4 Wishes | DONE | 6 / 6 |
| 5 Draw | DONE | 8 / 8 |
| 6 Recipient & Gifts | DONE | 7 / 7 |
| 7 Chat | DONE | 9 / 9 |
| 8 Notifications & Lifecycle | DONE | 8 / 8 |
| 9 Polish & Release | DONE | 8 / 8 |

## Сейчас

- ADR-007 **Masked Holly** (white/crimson/pine + dark) — лого + theme toggle; Ember Editorial снят как «AI default».
- Auth brand-first с `logo.png`, motion (envelope/badge/page), a11y (skip/focus/responsive).
- Security review note; prod compose + nginx; legal stubs; launch checklist + smoke script.
- OQ-19 PARTIAL (stubs; юр. ревью до публичного запуска).
- Prod на VPS поднят (`santa.visitly.org`); после UI/avatar-ревизии нужен rebuild api+web.
- Аватары: upload JPEG/PNG/WebP на API (OQ-16 closed без S3); профиль/онбординг с AvatarEditor.

## Проверки Phase 9

- `pnpm typecheck` / `lint` / `build` / `test` — OK (14 tests)
- Docs: launch-checklist, security-review-phase9, deploy/nginx.santa.conf

## Известные ограничения

- Legal stubs не заменяют юриста.
- TLS/DNS/Yandex prod credentials — на стороне деплоя.
- Invite code rate-limit — усилить при нагрузке.

## Следующий шаг

Деплой по [launch-checklist.md](./launch-checklist.md) на `santa.visitly.org`.
