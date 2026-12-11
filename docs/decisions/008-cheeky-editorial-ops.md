# ADR-008 — Visual concept: Cheeky Editorial Ops

- **Status:** Accepted
- **Date:** 2026-12-11
- **Supersedes:** [ADR-007](./007-visual-concept.md) Masked Holly

## Context

Полный редизайн UI: логотип Cheeky Santa (mask + cherry + cream) не совпадал с белым Masked Holly; глобальный snowfall/lights давали «дешёвый NY-сайт». Владелец продукта подтвердил hybrid recommendation из [docs/design/art-direction.md](../design/art-direction.md).

## Decision

**Mood:** «Cheeky Editorial Ops» —

- **Undercover** — бренд, dark theme, reveal, anonymous chat chrome
- **Editorial** — light surfaces (warm cream paper), typography, invite/home
- **Playful** — точечные stickers / hero CTA / empty states

**Palette foundation (tokens in `apps/web/src/shared/styles/index.css`):**

| Raw            | Hex       |
| -------------- | --------- |
| Deep Cherry    | `#98091F` |
| Christmas Red  | `#D51F36` |
| Warm Cream     | `#FFF4E6` |
| Ink            | `#261D20` |
| Blush Pink     | `#F5C8D5` |
| Pine Green     | `#173D32` |
| Champagne Gold | `#E4BD78` |

Semantic: `background`, `surface`, `surface-elevated`, `primary*`, `secondary`, `accent` (gold), text roles, border, focus, success/warning/error, disabled, overlay.

**Type:** **Unbounded** (display) + **Manrope** (UI), Cyrillic via Google Fonts. Self-host deferred (OQ-DESIGN-06).

**Motion:** CSS/SVG only (RD-MOTION-001 closed; no `motion` package).

**Defaults (amended 2026-12-11, RD-HOLIDAY-001):** по прямому запросу владельца добавлен мягкий глобальный снег с выключателем в настройках профиля и сохранением `ss-snow`; при reduced-motion снег не монтируется. Статичные ёлочные украшения на auth/home. Без гирлянды и постоянной анимации логотипа.

**Holiday polish:** общий SVG gift-loader для начальных загрузок, rounded gradient buttons; формы шириной до 36rem по центру контентной области. Это дополнение текущей концепции, палитра и архитектура сохраняются.

**Non-goals:** dual design systems; Telegram Mini App; API changes.

## Consequences

- Узнаваемость от лого; сильнее emotional peaks; designer-product feel.
- Redesign Phases 0–6 complete — Masked Holly retired as current.
- Deferred: OQ-DESIGN-05 (extra mascot poses), OQ-DESIGN-06 (self-host fonts).
  Closed: OQ-DESIGN-01 chrome RU, OQ-DESIGN-02 fonts, OQ-DESIGN-03 motion lib, OQ-DESIGN-04 nav IA.
