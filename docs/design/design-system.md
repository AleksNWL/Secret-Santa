# Дизайн-система — Cheeky Santa (редизайн)

**Статус:** Proposal (Phase 1) — не внедрять в production до approve art direction  
**Текущий MVP в коде:** ADR-007 Masked Holly — `apps/web/src/shared/styles/index.css`  
**Целевой mood:** [art-direction.md](./art-direction.md) — Hybrid «Cheeky Editorial Ops»  
**После approve:** ADR-008 + Phase 2 implementation

---

## Принципы

1. Семантические CSS variables — никаких hardcoded brand colors в страницах.
2. Один набор primitives; специальные CTA — variants, не one-off CSS на экранах.
3. Light ≠ inverted dark.
4. Кириллица first-class.
5. После миграции — не оставлять старые Masked Holly классы «на всякий случай».

---

## Цветовые токены

### Raw brand

```
--brand-cherry: #98091F;
--brand-red: #D51F36;
--brand-cream: #FFF4E6;
--brand-ink: #261D20;
--brand-blush: #F5C8D5;
--brand-pine: #173D32;
--brand-gold: #E4BD78;
```

### Semantic (целевые имена)

| Token | Light | Dark | Использование |
|-------|-------|------|---------------|
| `--color-bg` | `#FFF4E6` | `#14080A` | Page background |
| `--color-surface` | `#FFF9F0` | `#241418` | Panels on bg |
| `--color-surface-elevated` | `#FFFFFF` | `#2E1A1F` | Modals, elevated |
| `--color-primary` | `#D51F36` | `#E84555` | Primary CTA |
| `--color-primary-hover` | `#BE1A2F` | `#F0626E` | Hover |
| `--color-primary-pressed` | `#98091F` | `#C6283A` | Active |
| `--color-secondary` | `#173D32` | `#2F6B58` | Secondary accent / nav |
| `--color-accent` | `#E4BD78` | `#E4BD78` | Gold seals, highlights |
| `--color-accent-soft` | `#F5C8D5` | `#5A3340` | Soft playful |
| `--color-ink` | `#261D20` | `#FFF4E6` | Text primary |
| `--color-ink-secondary` | `#5C4A4E` | `#D4C0C4` | Text secondary |
| `--color-ink-muted` | `#8A7579` | `#A89296` | Muted |
| `--color-border` | `#E8D5C8` | `#3D282C` | Borders |
| `--color-focus` | `#173D32` | `#E4BD78` | Focus ring |
| `--color-ok` / success | `#173D32` | `#3D9B7A` | Success |
| `--color-warning` | `#B8863A` | `#E4BD78` | Warning |
| `--color-error` | `#A01028` | `#FF8A95` | Errors |
| `--color-disabled` | mix 40% | mix 40% | Disabled |
| `--color-overlay` | ink 45% | ink 70% | Modals |
| `--envelope-fill` | cream elevated | surface | Envelope |
| `--envelope-seal` | cherry / gold | gold | Wax seal |

Миграция: переименовать/расширить текущие `--color-*` в index.css; маппинг старых имён на время transition — только внутри design tokens файла, не в pages.

---

## Типографика

| Role | Font | Size / weight (guide) |
|------|------|------------------------|
| Display | Unbounded (или Golos) | clamp 2.5–3.5rem / 700 |
| Page heading | Unbounded / Manrope | clamp 1.75–2.25rem / 650 |
| Section heading | Manrope | 1.25–1.4rem / 650 |
| Body | Manrope / Onest | 1rem / 400–500, lh 1.5 |
| Body small | same | 0.9rem |
| Caption | same | 0.75–0.8rem, muted |
| Label | same | 0.8rem / 600, optional tracking |
| Button | same | 0.95rem / 600 |
| Numeric display | tabular-nums | 1.5–2.5rem display for countdown |

Подключение: Google Fonts или self-host (предпочтительно self-host для prod stability — решить в DS-002).

---

## Сетка и отступы

| Token | Value |
|-------|-------|
| `--space-1` … `--space-8` | 4 / 8 / 12 / 16 / 24 / 32 (+ `--space-10` 40, `--space-12` 48) |
| Content mobile | full + padding 16–20 |
| Content tablet | max 720 |
| Content desktop | max 960–1120; dual-column gutters 24–32 |
| Radius | `--radius-sm` 6 · `--radius-md` 10 · `--radius-lg` 16 · `--radius-pill` только chips |
| Border | 1.5px default; accent rails 3–4px sparingly |

---

## Компоненты — миграция

### Сейчас (сохранить поведение, заменить вид)

| Primitive | Класс сегодня | Действие |
|-----------|---------------|----------|
| Button | `.btn`, `.btn-primary/secondary/danger` | Redesign + variants: tertiary, icon, hero-cta |
| Field | `.field` | Labels, focus gold/pine, error |
| Toast | `.toast*` | Hierarchy by tone |
| Badge | `.badge` | Меньше uppercase spam; status dots |
| Envelope | `.envelope*` | Seal + multi-step motion |
| Chat bubble | `.chat-bubble*` | Undercover thread chrome |
| Theme toggle | `.theme-toggle` | Keep |
| Avatar editor | `.avatar-editor*` | Align radii/colors |
| Game card | `.game-card` | → invitation card |
| Status block | `.status-block` | Не дефолт для всего; surfaces |

### Добавить в Phase 2–4

Countdown, Stepper, Progress, Avatar / AvatarGroup, Tabs, Dialog/Sheet, Skeleton, EmptyState, ErrorState, Icon set (SVG), Seal, Ticket/InviteCard, Nav (bottom + rail), Special CTAs.

### Удалить после миграции

- `Snowfall` как global default  
- `festive-lights` гирлянда  
- Hardcoded `#f6e27a` bulb colors  
- Дублирующие inline styles на pages где возможно

---

## Навигационные паттерны

См. [art-direction.md](./art-direction.md) § Навигация и [screen-map.md](./screen-map.md).

---

## Dev preview

**DS-006:** route `/dev/design-system` (только non-prod / `import.meta.env.DEV`) — swatches, type scale, buttons, forms, envelope, empty samples, theme toggle.

---

## A11y baseline (сохранить и усилить)

- Skip link, focus-visible, 44px targets  
- Contrast AA for text/primary  
- `prefers-reduced-motion` для всех brand motions  
- Не передавать смысл только цветом (статусы: текст + цвет)  
- Chat anonymity: no giver identity via avatar/chrome

---

## Связь с ADR

| ADR | Статус |
|-----|--------|
| [007](../decisions/007-visual-concept.md) | Accepted — текущий код |
| 008 Cheeky Editorial Ops | Draft after human approve of this proposal |
