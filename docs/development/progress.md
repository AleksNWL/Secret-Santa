# Progress

**Обновлено:** 2026-12-11  
**Текущая фаза:** Phase 10 — Full Product Redesign  
**Статус фазы:** Phase 0–1 docs DONE — **ожидает approve art direction**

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
| 10 Full Redesign | IN PROGRESS | 2 / ~22 |

## Сейчас

- Phase 10 / RD-AUDIT-001 + RD-ART-001: audit + 3 концепции + recommendation **Cheeky Editorial Ops**.
- Документы: `docs/design/art-direction.md`, `design-system.md`, `screen-map.md`, `motion-system.md`, `tone-of-voice.md`, `redesign-roadmap.md`, `redesign-progress.md`; ADR-008 Proposed.
- **Production UI не менялся** — ждём подтверждения концепции.

## Известные ограничения (MVP)

- Legal stubs не заменяют юриста.
- TLS/DNS/Yandex prod credentials — на стороне деплоя.
- Invite code rate-limit — усилить при нагрузке.

## Следующий шаг

1. Человек: approve / скорректировать [art-direction.md](../design/art-direction.md).  
2. После approve: ADR-008 → Accepted, задача **RD-DS-001** (токены light/dark).
