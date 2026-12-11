# Motion System — Cheeky Santa

**Статус:** Proposal (Phase 1 / детализация в Phase 5)  
**Стек:** CSS + SVG предпочтительно; `motion` (Framer) — только если CSS не хватает для reveal (решение в RD-MOTION-001)  
**Обязательно:** `prefers-reduced-motion: reduce` → мгновенные конечные состояния, без обязательной анимации

---

## Принципы

1. Короткие (120–400ms UI; до ~1.2s для reveal sequence).
2. Тактильность > декоративность.
3. Анимируем смысл (открытие, подтверждение), не всё подряд.
4. Никаких бесконечных global effects (snowfall out).
5. Без layout shift: reserve space / opacity+transform only.
6. Один фирменный «hero motion» — envelope reveal.

---

## Токены motion

| Token | Value |
|-------|-------|
| `--ease-out` | `cubic-bezier(0.22, 1, 0.36, 1)` |
| `--ease-spring` | soft spring via CSS или motion spring `{ stiffness: 380, damping: 28 }` |
| `--dur-fast` | 120ms |
| `--dur-mid` | 220ms |
| `--dur-slow` | 400ms |
| `--dur-reveal-step` | 280–350ms |

---

## Каталог

| ID | Где | Поведение | Reduced |
|----|-----|-----------|---------|
| M-tap | Buttons | Scale 0.97 → 1 / slight Y | Instant color only |
| M-enter | Pages / sections | Fade + 8–12px Y | Instant show |
| M-step | Create wizard | Crossfade / slide horizontal | Instant swap |
| M-badge | Unread | Soft pulse once or rare | Static badge |
| M-progress | Gift / wishes | Width ease | Jump to value |
| M-seal | Reveal start | Seal crack / stamp | Hide seal, show content |
| M-ribbon | Reveal | Untie / slide off | Skip |
| M-flap | Reveal | Envelope open | Flap opacity down |
| M-card-in | Recipient card | Scale+fade settle | Instant |
| M-sticker | Empty / invite | Occasional pop | Static |
| M-wobble | Decor only | Very subtle, rare | Off |

---

## Reveal sequence (S-ENVELOPE)

Канонический сценарий (после успешного API `reveal`):

1. User taps sealed letter / primary CTA.  
2. Loading on control (не открывать имя).  
3. Backend OK → stamp/ribbon animation.  
4. Flap opens.  
5. Recipient card enters.  
6. Emotional line (ToV) + CTA к wishes / chat.

**До API success:** имя получателя не монтируется в DOM.

Ошибки: откат к sealed + toast.  
Повторный просмотр: короткий version без «сюрприза» или skip to card.

---

## Что убрать из MVP motion

- Global snowfall loop  
- Header bulb twinkle strip  
- Continuous logo bob на всех страницах (допустимо редко на auth)

---

## Performance

- `transform` / `opacity` only для continuous  
- SVG seal предпочтительнее canvas/3D  
- Не ставить Three.js / тяжёлые 3D ради конверта
