# Аутентификация

## Провайдер MVP

Только **Яндекс ID**. Реализация по актуальной официальной документации на момент Phase 2.

## Модель

```text
Browser                API                     Yandex
  │  GET /auth/yandex    │
  │─────────────────────►│  redirect + state + PKCE*
  │◄─────────────────────│
  │                      │◄──── callback code ───
  │                      │──── exchange code ───►
  │                      │◄─── tokens + userinfo
  │                      │ create/find AuthIdentity → User
  │                      │ create Session (httpOnly cookie)
  │◄── Set-Cookie ───────│
```

\*Использовать механизмы, которые поддерживает провайдер на момент реализации (state обязателен; PKCE — если поддерживается приложением Яндекс ID).

## Принципы

| Правило | Детали |
|---------|--------|
| User.id ≠ Yandex id | AuthIdentity связывает провайдера |
| Токены Yandex | Остаются на backend; не отдавать access/refresh на frontend без необходимости |
| Сессия приложения | Opaque session id в httpOnly Secure SameSite cookie; в БД — hash |
| CSRF | SameSite + для cookie-session рассмотреть CSRF-token на мутациях или double-submit |
| Logout | Revoke session |
| Logout all | Revoke all user sessions (OQ-14) |
| Invite continuity | `state` / `return_to` содержит безопасный relative path `/join/:token` |

## Onboarding gate

Endpoints профиля/игр требуют `onboardingCompletedAt != null`, кроме `/auth/*` и `/users/me/onboarding`.

## Удаление аккаунта

См. OQ-13. Минимум: revoke sessions, удалить/анонимизировать PII, сохранить целостность чужих игр.

## Будущие провайдеры

Таблица `AuthIdentity` готова к `telegram` и др. UI и flows других провайдеров **не реализуем** в v1.
