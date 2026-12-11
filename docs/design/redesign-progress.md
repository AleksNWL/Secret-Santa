# Redesign Progress

**Обновлено:** 2026-12-11  
**Текущая фаза:** Phase 1 Art Direction — **ожидает подтверждения**  
**Код production:** без массовых изменений (только docs)

---

## Сводка фаз

| Phase | Статус |
|-------|--------|
| 0 Audit | DONE |
| 1 Art Direction | DONE (pending human approve) |
| 2 Design System | TODO |
| 3 Key Screens | TODO |
| 4 Complete | TODO |
| 5 Motion & Polish | TODO |
| 6 Final Audit | TODO |

---

## Сейчас

- Зафиксированы audit + 3 концепции + hybrid recommendation **Cheeky Editorial Ops**.  
- Документы: art-direction, design-system (proposal), screen-map, motion, ToV, roadmap.  
- Следующий шаг человека: approve / скорректировать направление → ADR-008 → RD-DS-001.

---

## Audit inventory

### Routes (apps/web/src/app/router.tsx)

`/auth`, `/onboarding`, `/join`, `/join/:token`, `/privacy`, `/terms`, `/games`, `/games/create`, `/games/:id`, `/games/:id/wishes`, `/games/:id/recipient`, `/games/:id/chats`, `/games/:id/chats/:conversationId`, `/games/:id/manage`, `/games/:id/settings`, `/notifications`, `/profile`, `/profile/settings`

### Shared UI modules

| Module | Path |
|--------|------|
| App shell | `app/layouts/app-shell.tsx` |
| Styles / tokens | `shared/styles/index.css` |
| Theme | `shared/lib/theme.ts`, `shared/ui/theme-toggle.tsx` |
| Snowfall | `shared/ui/snowfall.tsx` ← remove as global |
| Toast | `shared/ui/toast.tsx`, `toast-context.ts` |
| Avatar editor | `shared/ui/avatar-editor.tsx` |
| Logo | `public/logo.png` |

### CSS primitive classes (high level)

`btn*`, `field`, `form`, `game-card`, `game-list`, `member-*`, `badge`, `status-*`, `envelope*`, `chat-*`, `toast*`, `brand-*`, `nav*`, `app-*`, `hero`, `lede`, `eyebrow`, `page-heading`, `festive-*`, `snowfall`

### Logo color read

Deep Cherry bg · Christmas Red hat · Warm Cream fur/eyes · Ink mask — база новой палитры.

### Проблемы (top)

1. Palette ≠ logo  
2. Global snow + lights  
3. Homogeneous card layouts  
4. Hub not stage-aware visually  
5. Weak reveal  
6. Nav not mobile/desktop distinct  
7. Neutral ToV  
8. Thin component set  

### Keep

Routes, API, authZ, reveal gating, theme persistence, logo asset, a11y baseline, CSS-var approach.

---

## Decisions log (redesign)

| Дата | Решение |
|------|---------|
| 2026-12-11 | Phase 0–1 docs only; no production UI rewrite until approve |
| 2026-12-11 | Recommended hybrid: Undercover + Editorial + Playful accents |

---

## Completed redesign tasks

- RD-AUDIT-001 DONE  
- RD-ART-001 DONE (pending approve)

## Next task (after approve)

- RD-DS-001 — ADR-008 + semantic tokens
