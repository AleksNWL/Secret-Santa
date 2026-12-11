# Дизайн-система — Cheeky Santa (редизайн)

**Статус:** Accepted — Phase 2–6 complete (tokens → screens → motion → QA)  
**Код:** `apps/web/src/shared/styles/index.css` (ADR-008)  
**Mood:** [art-direction.md](./art-direction.md) — Hybrid «Cheeky Editorial Ops»  
**Motion:** [motion-system.md](./motion-system.md) — CSS/SVG only

---

## Принципы

1. Семантические CSS variables — никаких hardcoded brand colors в страницах.
2. Один набор primitives; специальные CTA — variants, не one-off CSS на экранах.
3. Light ≠ inverted dark.
4. Кириллица first-class.
5. После миграции — не оставлять старые Masked Holly классы «на всякий случай».

### Holiday polish — RD-HOLIDAY-001 (2026-12-11)

- `Snowfall`: фон без pointer events, 32/18 частиц desktop/mobile; выключатель в настройках профиля сохраняет `ss-snow`; reduced-motion убирает снег.
- `HolidayOrnaments`: статичные SVG-игрушки на auth/home, cherry/pine/gold.
- `GiftLoader`: общий `role=status`, контекстная подпись, SVG-подарок; применяется к начальным загрузкам данных и проверке сессии. Превью — `/dev/design-system`.
- Формы и flow-page: до 36rem, `width:100%`, auto margins; на desktop центрируются в области справа от навигации.
- `.btn`: радиус 14px; `.btn-hero`: 16px; primary/hero — градиент, блик, объёмная тень и отклик на нажатие. Disabled/focus/danger сохранены.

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

| Token                      | Light          | Dark      | Использование          |
| -------------------------- | -------------- | --------- | ---------------------- |
| `--color-bg`               | `#FFF4E6`      | `#14080A` | Page background        |
| `--color-surface`          | `#FFF9F0`      | `#241418` | Panels on bg           |
| `--color-surface-elevated` | `#FFFFFF`      | `#2E1A1F` | Modals, elevated       |
| `--color-primary`          | `#D51F36`      | `#E84555` | Primary CTA            |
| `--color-primary-hover`    | `#BE1A2F`      | `#F0626E` | Hover                  |
| `--color-primary-pressed`  | `#98091F`      | `#C6283A` | Active                 |
| `--color-primary-ink`      | `#FFFFFF`      | `#FFF4E6` | Text on primary CTA    |
| `--color-secondary`        | `#173D32`      | `#2F6B58` | Secondary accent / nav |
| `--color-accent`           | `#E4BD78`      | `#E4BD78` | Gold seals, highlights |
| `--color-accent-soft`      | `#F5C8D5`      | `#5A3340` | Soft playful           |
| `--color-ink`              | `#261D20`      | `#FFF4E6` | Text primary           |
| `--color-ink-secondary`    | `#5C4A4E`      | `#D4C0C4` | Text secondary         |
| `--color-ink-muted`        | `#8A7579`      | `#A89296` | Muted                  |
| `--color-border`           | `#E8D5C8`      | `#3D282C` | Borders                |
| `--color-focus`            | `#173D32`      | `#E4BD78` | Focus ring             |
| `--color-ok` / success     | `#173D32`      | `#3D9B7A` | Success                |
| `--color-warning`          | `#B8863A`      | `#E4BD78` | Warning                |
| `--color-error`            | `#A01028`      | `#FF8A95` | Errors                 |
| `--color-disabled`         | mix 40%        | mix 40%   | Disabled               |
| `--color-overlay`          | ink 45%        | ink 70%   | Modals                 |
| `--envelope-fill`          | cream elevated | surface   | Envelope               |
| `--envelope-seal`          | cherry / gold  | gold      | Wax seal               |

Миграция: переименовать/расширить текущие `--color-*` в index.css; маппинг старых имён на время transition — только внутри design tokens файла, не в pages.

---

## Типографика (RD-DS-002)

**Решение:** Display = **Unbounded**, UI = **Manrope** (оба с кириллицей).  
Подключение: Google Fonts (`index.html`). Self-host отложен (OQ-DESIGN-06).

| Role         | Class / token                      | Spec                              |
| ------------ | ---------------------------------- | --------------------------------- |
| Display      | `.type-display` / `--text-display` | Unbounded 700, clamp 2.5–3.5rem   |
| Page heading | `.type-page` / `--text-page`       | Unbounded 700, clamp 1.75–2.25rem |
| Section      | `.type-section` / `--text-section` | Manrope 600, ~1.2–1.4rem          |
| Body         | `.type-body` / `--text-body`       | Manrope 400, 1rem / lh 1.5        |
| Body small   | `.type-body-sm`                    | 0.9rem                            |
| Caption      | `.type-caption`                    | 0.78rem muted                     |
| Label        | `.type-label`                      | 0.8rem / 600 + tracking           |
| Button       | `.type-button` / `.btn`            | 0.95rem / 600                     |
| Numeric      | `.type-numeric`                    | Unbounded + `tabular-nums`        |

Mapped: `.hero h1` → page; `.brand-hero` → display; `.lede` → body; `.field span` → label; `.eyebrow` → caption.

---

## Сетка и отступы (RD-DS-002)

| Token                      | Value                                                     |
| -------------------------- | --------------------------------------------------------- |
| `--space-1` … `--space-12` | 4 / 8 / 12 / 16 / **20** / 24 / 32 / 40 / 48              |
| `--content-max-sm/md/lg`   | 36rem / 45rem / 70rem                                     |
| `--radius-sm/md/lg/pill`   | 6 / 10 / 16 / 999                                         |
| `--border-width`           | 1.5px                                                     |
| `.app-main`                | `min(var(--content-max-md), 100%)`; padding 16→24 from md |

---

## Компоненты — миграция

### Primitives (RD-DS-003 DONE)

| Primitive    | Classes                                                                    |
| ------------ | -------------------------------------------------------------------------- |
| Button       | `.btn` + `primary` / `secondary` / `tertiary` / `danger` / `icon` / `hero` |
| Field        | `.field`, `.field-invalid`, shared input/textarea/select focus ring        |
| Surface      | `.surface`, `.surface-elevated`, `.surface-accent` (`.status-block` alias) |
| Toast        | `.toast` + `error` / `success` (gold rail default)                         |
| Badge        | `.badge` + `attention` / `success` / `muted` (dot, no uppercase spam)      |
| Avatar       | `.avatar` + `sm/md/lg/xl` / `ring`; editor aligned to cream/cherry         |
| Theme toggle | `.theme-toggle`                                                            |
| Game card    | `.game-card` (ticket-leaning surface; full invite card later)              |

### Brand SVG kit (RD-DS-005)

`BrandIcon` — `envelope | tree | gift | tag | star | flake | mask | ribbon`
Тоны: `brand` (default) / `ink` / `muted`. CSS classes `.bi-fill|accent|ink|cream`.

Wired lightly: auth motif, home empty states. Full envelope motion — Phase 3/5.

### Добавлено к Phase 6

Countdown, wizard steps, progress, Avatar editor, tabs (home/game-nav), EmptyState, BrandIcon kit, Seal, InviteTicket, bottom nav + rail, hero CTA.

### Удалено в RD-DS-001+

- Global `Snowfall` + `festive-lights`
- Dot-grid body pattern / holly greens as default surfaces
- Masked Holly as current visual concept (ADR-007 superseded)

### Compat

Compat aliases (`--color-bg-elevated`, `--color-accent-cta`, …) remain only in tokens file for older class names — not a dual DS.

---

## Навигационные паттерны (RD-DS-004)

| Viewport                | Pattern                                                                         |
| ----------------------- | ------------------------------------------------------------------------------- |
| Mobile (<1024, authed)  | Compact topbar + **bottom nav** (Игры / Создать / События / Профиль)            |
| Desktop (≥1024, authed) | **Left rail** (бренд, Игры, Создать, Код, Уведомления, Профиль, theme, legal)   |
| In-game                 | Sticky **game-nav** tabs: Обзор · Пожелания · Чаты · Конверт · Управление (org) |
| Guest                   | Topbar only (бренд + Вход + theme)                                              |

Routes unchanged. Wordmark chrome: «Тайный Санта».

---

## Dev preview

**RD-DS-006 DONE:** `/dev/design-system` при `import.meta.env.DEV` — colors, type, buttons, fields, surfaces, badges, toasts, avatars, BrandIcon grid, empty state, theme toggle. В production route не регистрируется.

---

## A11y baseline (сохранить и усилить)

- Skip link, focus-visible, 44px targets
- Contrast AA for text/primary
- `prefers-reduced-motion` для всех brand motions
- Не передавать смысл только цветом (статусы: текст + цвет)
- Chat anonymity: no giver identity via avatar/chrome

---

## Связь с ADR

| ADR                                             | Статус                                       |
| ----------------------------------------------- | -------------------------------------------- |
| [007](../decisions/007-visual-concept.md)       | **Superseded** — Masked Holly (history only) |
| [008](../decisions/008-cheeky-editorial-ops.md) | **Accepted** — текущий visual concept        |

### Ёлка вместо печати — RD-HOLIDAY-002

В общем наборе иконок `seal` заменён на `tree`: хвойная ёлка с золотой звездой и игрушками. Все вызовы BrandIcon обновлены, включая приглашение и конверт. Внутренние названия стадий ceremony (`seal`) и CSS-классы сохраняются, логика раскрытия не меняется.

### Проверка иконок и оформление — RD-HOLIDAY-003

Все восемь иконок проверены в light/dark, brand/ink/muted (40/24/16px). Маска и бирка имеют настоящие SVG-прорези (`fillRule=evenodd`), монохромный конверт сохраняет складки за счёт просветов, ribbon изображает бант, flake имеет шесть симметричных лучей, tree учитывает tone. В dev-preview добавлены русские подписи и описания.

Снег управляется только из «Настройки аккаунта → Оформление» (тот же компонент доступен в dev-preview). Общий `useSnowPreference` синхронизирует настройку и фон, сохраняет `ss-snow` и реагирует на storage events других вкладок; при недоступном хранилище работает до перезагрузки. Reduced-motion имеет приоритет, настройка остаётся доступной с пояснением о приостановке снега. Плавающей плашки нет.

Нативные scrollbars визуально скрыты глобально через `scrollbar-width:none` и `::-webkit-scrollbar`; overflow и обработчики ввода не изменены, прокрутка сохраняется.
