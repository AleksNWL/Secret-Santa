# ADR-007 — Visual concept & tokens (MVP)

- **Status:** Accepted
- **Date:** 2026-12-11

## Context

Phase 9 требует зафиксировать визуальную концепцию до полировки. Ограничения из UX: не Inter/Roboto; не purple-on-white; не cream+terracotta broadsheet; brand-first на auth; атмосфера без декоративного шума.

## Decision

**Mood:** «Ember Editorial» — тёплый вечерний фон, янтарный акцент, serif display + humanist sans.

| Token | Value |
|-------|-------|
| `--color-bg` | `#1a1410` |
| `--color-bg-elevated` | `#261c16` |
| `--color-ink` | `#f6efe6` |
| `--color-ink-muted` | `#cbbba8` |
| `--color-accent` | `#c45c26` |
| `--color-accent-soft` | `#e8a47a` |
| `--color-ok` | `#6f9e6b` |
| `--color-error` | `#d4655a` |
| `--font-display` | Fraunces / Iowan Old Style / Palatino / Georgia |
| `--font-body` | Source Sans 3 / Avenir Next / Segoe UI |
| `--radius-md` | `12px` |
| Motion | envelope flap, badge soft-pulse, page enter fade; all respect `prefers-reduced-motion` |

Motif: закрытый конверт / тлеющий свет — один сильный visual, без emoji-коллажа.

## Consequences

+ Единый язык на всех экранах MVP.  
− Смена палитры потребует правки CSS variables, не компонентной библиотеки.
