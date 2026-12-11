# Redesign Roadmap

Полный редизайн frontend «Тайный Санта» при сохранении функциональности и API.

**Протокол:** одна согласованная задача за итерацию ([AGENTS.md](../../AGENTS.md)).  
**Сейчас:** Phase 0–6 DONE — redesign complete.  
**Прогресс:** [redesign-progress.md](./redesign-progress.md)

---

## Фазы

| Phase | Название | Статус |
|-------|----------|--------|
| 0 | Design Audit | DONE |
| 1 | Art Direction | DONE (approved) |
| 2 | Design System | DONE |
| 3 | Key Screens | DONE |
| 4 | Complete Redesign | DONE |
| 5 | Motion & Polish | DONE |
| 6 | Final Audit | DONE |

---

## Phase 0 — Design Audit

### RD-AUDIT-001 — Full frontend & brand audit
- **Цель:** Inventory экранов/компонентов/токенов; проблемы; keep/rewrite  
- **Артефакты:** [art-direction.md](./art-direction.md), [redesign-progress.md](./redesign-progress.md)  
- **Критерии:** список экранов = router; лого описан; проблемы зафиксированы  
- **Статус:** DONE

---

## Phase 1 — Art Direction

### RD-ART-001 — Three concepts + recommendation
- **Цель:** A/B/C + hybrid recommendation, palette, type, nav, key screens  
- **Артефакты:** art-direction, design-system (proposal), motion, ToV, screen-map update  
- **Критерии:** 3 концепции с +/-; выбранное направление; open questions  
- **Статус:** DONE (approved 2026-12-11)

---

## Phase 2 — Design System

### RD-DS-001 — ADR-008 + semantic tokens (light/dark)
- **Deps:** approve RD-ART-001  
- **Экраны:** global CSS  
- **Компоненты:** tokens only  
- **Цель:** внедрить палитру Cheeky Santa; убрать Masked Holly defaults  
- **Acceptance:** обе темы; AA contrast spot-check; нет snowfall default  
- **Статус:** DONE

### RD-DS-002 — Typography + spacing scale
- **Deps:** RD-DS-001  
- **Цель:** подклюить display/body fonts; type roles; space/radius  
- **Acceptance:** кириллица; roles в CSS; index.html/fonts updated  
- **Статус:** DONE  
- **Решение:** Unbounded + Manrope (Google Fonts); self-host → OQ-DESIGN-06

### RD-DS-003 — Core primitives redesign
- **Deps:** RD-DS-002  
- **Компоненты:** Button variants, Field, Badge, Toast, Surface, Avatar  
- **Acceptance:** единый вид; old holly look gone from primitives  
- **Статус:** DONE

### RD-DS-004 — Navigation shell (mobile + desktop)
- **Deps:** RD-DS-003  
- **Компоненты:** AppShell, bottom nav, desktop rail  
- **Экраны:** all  
- **Acceptance:** разные композиции mobile/desktop; routes intact  
- **Статус:** DONE  
- **Решение IA:** bottom nav = Игры / Создать / События / Профиль; Join только rail + home (OQ-DESIGN-04 closed)

### RD-DS-005 — Brand SVG kit (minimal)
- **Deps:** RD-DS-001  
- **Компоненты:** envelope, seal, gift, tag, star, flake, mask, ribbon (SVG)  
- **Acceptance:** согласованный стиль с logo.png; без стока  
- **Статус:** DONE  
- **Код:** `apps/web/src/shared/ui/brand-icons/`

### RD-DS-006 — Dev design-system preview page
- **Deps:** RD-DS-003  
- **Route:** `/dev/design-system` (DEV only)  
- **Acceptance:** tokens/components preview; theme toggle  
- **Статус:** DONE

---

## Phase 3 — Key Screens

### RD-KEY-001 — Auth redesign
- **Deps:** RD-DS-004  
- **Экраны:** S-AUTH  
- **Acceptance:** postcard composition; 1 primary CTA; logo once; no snow  
- **Статус:** DONE

### RD-KEY-002 — Home (empty + list)
- **Deps:** RD-DS-004  
- **Экраны:** S-HOME-EMPTY, S-HOME, S-ARCHIVE  
- **Acceptance:** не dashboard; invitation cards; attention states  
- **Статус:** DONE

### RD-KEY-003 — Game hub stage-aware (pre/post draw)
- **Deps:** RD-KEY-002  
- **Экраны:** S-GAME-HUB  
- **Acceptance:** разные композиции по status; countdown; primary CTA hierarchy  
- **Статус:** DONE

### RD-KEY-004 — Recipient reveal experience
- **Deps:** RD-DS-005, RD-KEY-003  
- **Экраны:** S-ENVELOPE, S-RECIPIENT  
- **Acceptance:** multi-step motion; API-gated; reduced-motion; error/loading  
- **Статус:** DONE  

**Gate:** review ключевых экранов в браузере → approve → Phase 4.

---

## Phase 4 — Complete Redesign (группами)

### RD-ALL-001 — Onboarding + Create wizard + Join
- **Экраны:** S-ONB, S-CREATE, S-JOIN-*  
- **Статус:** DONE

### RD-ALL-002 — Invite ticket + share surfaces
- **Экраны:** S-CREATE-DONE / hub invite  
- **Acceptance:** screenshot-worthy ticket  
- **Статус:** DONE  
- **Код:** `apps/web/src/shared/ui/invite-ticket.tsx`

### RD-ALL-003 — Wishes + wishlist
- **Экраны:** S-WISHES  
- **Статус:** DONE

### RD-ALL-004 — Chats list + thread
- **Экраны:** S-CHATS, S-CHAT  
- **Acceptance:** anonymity preserved; readable  
- **Статус:** DONE

### RD-ALL-005 — Manage + game settings
- **Экраны:** S-MANAGE, S-SETTINGS  
- **Статус:** DONE

### RD-ALL-006 — Notifications + profile + account
- **Экраны:** S-NOTIF, S-PROFILE, S-PROFILE-SET  
- **Статус:** DONE

### RD-ALL-007 — Empty / error language + legal typography
- **Экраны:** all states + S-LEGAL-*  
- **Статус:** DONE

---

## Phase 5 — Motion & Polish

### RD-MOTION-001 — Motion library decision + reveal polish
- **Deps:** RD-KEY-004  
- **Acceptance:** documented choice CSS vs motion; reveal feels like event  
- **Статус:** DONE  
- **Решение:** CSS/SVG only; OQ-DESIGN-03 closed

### RD-MOTION-002 — Micro-interactions pass
- **Deps:** RD-MOTION-001  
- **Статус:** DONE  
- **Внедрено:** toast/bubble/stamp/wizard/badge-once + reveal spring

### RD-MOTION-003 — Light/dark polish + copy pass (ToV)
- **Deps:** RD-ALL-*  
- **Статус:** DONE  
- **Заметки:** dark primary-ink cream; gift/reveal ToV aligned

---

## Phase 6 — Final Audit

### RD-QA-001 — Visual / a11y / responsive audit
- **Breakpoints:** 320…1920  
- **Acceptance:** no h-scroll; themes; reduced-motion; browser-checked  
- **Статус:** DONE  
- **Код:** `overflow-x: clip`; reduced-motion covers new motions; img max-width

### RD-QA-002 — Functional regression + typecheck/lint/build
- **Acceptance:** flows intact; `pnpm typecheck && lint && build` OK  
- **Статус:** DONE

### RD-QA-003 — Docs sync + retire Masked Holly as current
- **Acceptance:** design docs = code; ADR-008 Accepted; progress updated  
- **Статус:** DONE

---

## Миграция компонентов (сводка)

```
Phase 2: tokens → type → primitives → shell → SVG → preview
Phase 3: auth → home → hub → reveal  (defines product face)
Phase 4: remaining screens in 7 groups
Phase 5: motion + copy
Phase 6: QA
```

Правило: после замены primitive — удалить мёртвый CSS; не держать dual design systems.

---

## Риски и открытые вопросы

| ID | Вопрос | Влияние |
|----|--------|---------|
| OQ-DESIGN-01 | Wordmark в UI: «Тайный Санта» vs «Secret Santa» | **Closed for chrome:** «Тайный Санта»; title/meta can stay EN |
| OQ-DESIGN-02 | Display font: Unbounded vs Golos vs Playfair | **Closed:** Unbounded + Manrope |
| OQ-DESIGN-03 | Нужен ли `motion` package для reveal | **Closed:** CSS/SVG only |
| OQ-DESIGN-04 | Bottom nav items: Join отдельной вкладкой? | **Closed:** Join в rail «Код» + home CTA; bottom без Join |
| OQ-DESIGN-05 | Нужны ли доп. позы Cheeky Santa (PNG/SVG) beyond logo | Empty states |
| OQ-DESIGN-06 | Self-host fonts vs Google Fonts | **Deferred:** Google Fonts now; self-host later |
| RISK-01 | Scope creep «переписать всё сразу» | Нарушение protocol |
| RISK-02 | Playful перегруз → детский вид | Art direction drift |
| RISK-03 | Dark theme слишком красная → readability | A11y |
| RISK-04 | Регрессии anonymity в chat chrome | Security |

---

## Вне scope редизайна

- Backend / API contract changes  
- Telegram Mini App  
- Новые бизнес-фичи вне roadmap  
- Моки вместо живых данных  
- Обязательные e2e на каждый экран
