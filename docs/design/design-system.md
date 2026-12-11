# Дизайн-система (MVP)

Утверждено: [ADR-007](../decisions/007-visual-concept.md) — **Masked Holly** (white / crimson / pine + dark).

## CSS variables

См. `apps/web/src/shared/styles/index.css` (`:root` / `html[data-theme='dark']`).

## Typography

- Display: **Outfit** (brand / H1) — геометричный, не editorial serif.
- Body: **DM Sans** для UI.
- Scale: H1 `clamp(1.85rem, 5vw, 2.75rem)`; body ~1rem; muted 0.9–0.95rem.

## Color roles

| Role | Use |
|------|-----|
| Accent (red) | Primary CTA, brand wordmark, left rail on cards |
| Secondary (green) | Active nav underline, badges, toast rail, focus |
| Elevated / border | Surfaces without soft multi-shadow cards |

## Primitives (v1, без overbuild)

| Primitive | Где |
|-----------|-----|
| Button | `.btn`, `.btn-primary`, `.btn-secondary`, `.btn-danger` |
| Field | `.field` + input/textarea |
| Toast | shared toast context |
| Badge | `.badge` + soft pulse |
| Envelope | `.envelope*` |
| Chat bubble | `.chat-bubble` |
| Status block | `.status-block` |
| Theme toggle | `.theme-toggle` |
| Logo mark | `.brand-mark` / `.brand-hero-logo` |

Radix/shadcn **не** подключены в MVP — достаточно CSS primitives.

## Motion

1. Envelope flap open / idle breathe  
2. Badge soft-pulse (unread)  
3. Page enter (`.page-enter`)  
4. Button micro lift (`translateY(-1px)`)  

Все отключаются при `prefers-reduced-motion: reduce`.

## A11y

- Skip link к `#main`
- `:focus-visible` кольцо (green) на интерактивных
- Hit target ≥ 44px на primary actions / theme toggle
- `aria-live` для toasts
- Theme preference persisted; initial paint via inline boot script in `index.html`
