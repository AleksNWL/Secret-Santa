# Состояния экранов

Общий набор для data-экранов: **loading · empty · error · success**. Ниже — специфичные состояния.

| Экран | Специфичные состояния |
|-------|----------------------|
| S-HOME | empty (нет игр); list; partial error refresh |
| S-JOIN-PREVIEW | loading; invalid/expired invite; already member → redirect; ready to join |
| S-GAME-HUB | по status: RECRUITING / DRAWING spinner / PREPARING (envelope CTA) / EXCHANGE / COMPLETED / CANCELLED |
| S-WISHES | empty form; saved; editing after draw (banner «Санта получит уведомление») |
| S-ENVELOPE | sealed; revealing (optimistic wait for API); revealed; reduced-motion path |
| S-CHATS | no conversations yet; locked recipient until reveal; list |
| S-CHAT | empty thread; sending; failed+retry; offline; anonymous header |
| S-MANAGE | recruiting tools; post-draw limited; draw confirm; not enough members error |
| S-NOTIF | empty; unread; deep-link target missing |

## Attention badges (home / hub)

- Unread messages
- Reveal recipient
- Fill wishes (если product решит подсвечивать)
- Org: draw failed / ready to draw
