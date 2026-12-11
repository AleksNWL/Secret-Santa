# ADR-008 — Visual concept: Cheeky Editorial Ops

- **Status:** Proposed (ожидает approve владельца продукта)
- **Date:** 2026-12-11
- **Supersedes:** [ADR-007](./007-visual-concept.md) Masked Holly — после accept и внедрения токенов

## Context

Полный редизайн UI: логотип Cheeky Santa (mask + cherry + cream) не совпадает с белым Masked Holly; глобальный snowfall/lights дают «дешёвый NY-сайт»; композиции экранов однотипны. Phase 0–1 зафиксировали три концепции и hybrid recommendation в [docs/design/art-direction.md](../design/art-direction.md).

## Decision (proposed)

**Mood:** «Cheeky Editorial Ops» —

- **Undercover** — бренд, dark theme, reveal, anonymous chat chrome  
- **Editorial** — light surfaces (warm cream paper), typography, invite/home  
- **Playful** — точечные stickers / hero CTA / empty states  

**Palette foundation:** Deep Cherry `#98091F`, Christmas Red `#D51F36`, Warm Cream `#FFF4E6`, Ink `#261D20`; accents Blush / Pine / Gold.

**Type (proposed):** Unbounded or Golos (display) + Manrope or Onest (UI) — final pick in RD-DS-002.

**Motion:** CSS/SVG first; optional `motion` only for reveal if needed.

**Non-goals:** dual design systems; Telegram Mini App; API changes; permanent snowfall.

## Consequences

+ Узнаваемость от лого; сильнее emotional peaks; designer-product feel.  
− Нужна миграция всех экранов по roadmap; риск scope creep — фазы и gates обязательны.  
− ADR-007 остаётся описанием **текущего** кода до Phase 2 complete.

## Approve checklist

- [ ] Концепция hybrid принята (или зафиксированы правки)
- [ ] OQ-DESIGN-01…06 решены или отложены явно
- [ ] Status → Accepted; progress → Phase 2 RD-DS-001
