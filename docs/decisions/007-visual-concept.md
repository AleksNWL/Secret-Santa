# ADR-007 — Visual concept & tokens (MVP)

- **Status:** Accepted (revised)
- **Date:** 2026-12-11
- **Supersedes mood:** «Ember Editorial» (warm amber / dark cream) — слишком «AI default»

## Context

Phase 9 зафиксировал визуальную концепцию. После появления брендового логотипа (ninja-Santa) и фидбека на «ИИ-дизайн» палитра сменилась на светлую **белый / красный / зелёный** с опциональной тёмной темой. Ограничения UX: не Inter/Roboto; не purple-on-white; не cream+terracotta broadsheet; brand-first на auth; плоский bold стиль как у лого.

## Decision

**Mood:** «Masked Holly» — белый холст, crimson accent из лого, pine green как второй акцент; тёмная тема — глубокий красно-чёрный фон.

| Token | Light | Dark |
|-------|-------|------|
| `--color-bg` | `#ffffff` | `#140a0a` |
| `--color-bg-elevated` | `#f4f6f3` | `#1f1010` |
| `--color-ink` | `#1a1212` | `#f7f1ee` |
| `--color-ink-muted` | `#5a5550` | `#c2b0a8` |
| `--color-accent` | `#c62828` | `#ef5350` |
| `--color-secondary` | `#2e7d32` | `#66bb6a` |
| `--color-ok` | `#2e7d32` | `#81c784` |
| `--color-error` | `#b71c1c` | `#ef9a9a` |
| `--font-display` | Outfit | Outfit |
| `--font-body` | DM Sans | DM Sans |
| `--radius-md` / `--radius-sm` | `10px` / `6px` | same |
| Theme | `data-theme=light\|dark` + localStorage `ss-theme` | |
| Motif | Logo + flat envelope; festive snowfall/lights (respect `prefers-reduced-motion`); без emoji-коллажа | |

Asset: `apps/web/public/logo.png`.

## Consequences

+ Бренд читается с первого экрана; светлая тема по умолчанию ближе к лого.  
− Нужен toggle и smoke на обеих темах.  
− Redeploy web image после смены токенов/лого.
