# План дизайн-системы

Финальные токены и визуал — **после** согласования концепции. Здесь — каркас работ.

## Этапы

1. Утвердить mood references (Christmas Editorial × Playful Holiday) — что оставляем/убираем.
2. Определить CSS variables: color, type scale, space, radius, elevation, motion.
3. Шрифты: выразительная пара (display + text), **не** Inter/Roboto/Arial default stack.
4. Базовые primitives на Radix/shadcn: Button, Input, Textarea, Dialog, Sheet, Toast, Tabs.
5. Product components: GameStageBadge, Countdown, Envelope, InviteShare, MemberProgress, ChatBubble, NotificationItem.
6. Motion guidelines: 2–3 signature animations; reduced-motion variants.
7. A11y: focus rings, contrast, hit targets, keyboard sheets.

## Ограничения v1

- Не строить огромную компонентную библиотеку «на вырост».
- Не карточки ради карточек.
- Атмосфера через фон/типографику/один сильный visual motif — не через декоративный шум.

## Deliverable перед активной UI-полировкой (Phase 9)

Короткий ADR в `decisions/` с утверждёнными токенами и ссылкой на reference.
