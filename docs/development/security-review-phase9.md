# Security review pass — Phase 9

Дата: 2026-12-11. Чеклист по [testing-strategy.md](./testing-strategy.md) и [security.md](../architecture/security.md).

## Проверено в коде

| Пункт | Статус | Notes |
|-------|--------|-------|
| Session guards на protected REST | OK | `SessionGuard` + `OnboardedGuard` |
| Membership / org checks | OK | `GameAccessService` |
| Recipient secrecy pre-reveal | OK | `{ revealed: false }`; hub без assignments; tests |
| Chat anonymity DTO | OK | `fromMe` only; santa title fixed; isolation tests |
| Mutual pair no link | OK | no `linkedConversationId` |
| Conversation IDOR → 404 | OK | non-member gets NOT_FOUND |
| Draw concurrency / idempotency | OK | FOR UPDATE + tests |
| Message rate limit | OK | in-memory 30/min/user |
| OAuth tokens not on client | OK | only session cookie |
| Logs: no assignment/message bodies | OK | structured events without secrets |
| Dev auth off in prod | OK | `ENABLE_DEV_AUTH` gated by `!isProduction` |
| Cookies Secure in prod | Config | set `COOKIE_SECURE=true` |
| CSP / security headers | OK | nginx prod template |
| Invite enumeration | Partial | unguessable token; code short — rate limit join recommended next |

## Остаточные риски (осознанно)

- In-memory rate limits / OAuth state не multi-instance.
- Нет CSRF token (SameSite cookie + same-origin SPA).
- Operator sees DB (documented).
- Legal stubs не заменяют юр. ревью (OQ-19).

## Вердикт

MVP готов к prod-like деплою при корректных env (secrets, Yandex redirect, `ENABLE_DEV_AUTH=false`, HTTPS).
