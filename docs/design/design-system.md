# Дизайн-система (MVP)

Утверждено: [ADR-007](../decisions/007-visual-concept.md) — **Ember Editorial**.

## CSS variables

См. `apps/web/src/shared/styles/index.css` (`:root`).

## Typography

- Display: выразительный serif для brand / H1.
- Body: humanist sans для UI.
- Scale: H1 `clamp(2rem, 5vw, 3rem)`; body ~1rem; muted 0.9–0.95rem.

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

Radix/shadcn **не** подключены в MVP — достаточно CSS primitives.

## Motion

1. Envelope flap open  
2. Badge soft-pulse (unread / live status)  
3. Page enter (`.page-enter`)  

Все отключаются при `prefers-reduced-motion: reduce`.

## A11y

- Skip link к `#main`
- `:focus-visible` кольцо на интерактивных
- Hit target ≥ 44px на primary actions (padding)
- `aria-live` для toasts (уже в toast UI)
