# Motion System — Cheeky Santa

**Статус:** Accepted (RD-MOTION-001…003)  
**Стек:** **CSS + SVG only** — без Framer / `motion` package  
**Хелпер:** `usePrefersReducedMotion` (`apps/web/src/shared/lib/motion.ts`)  
**Обязательно:** `prefers-reduced-motion: reduce` → skip ceremony after API, instant dossier

---

## Решение библиотеки (RD-MOTION-001)

| Вариант            | Вердикт                                                     |
| ------------------ | ----------------------------------------------------------- |
| CSS / SVG + timers | **Выбрано** — достаточно для envelope sequence; zero bundle |
| `motion` / Framer  | Отклонено для MVP — OQ-DESIGN-03 **closed**                 |

Reveal уже API-gated и step-based (`idle → loading → seal → ribbon → flap → card`). Polished timings use `--dur-reveal-step` + `--ease-spring`.

---

## Принципы

1. Короткие (120–400ms UI; ~1.0–1.3s для reveal sequence).
2. Тактильность > декоративность.
3. Анимируем смысл (открытие, подтверждение), не всё подряд.
4. По запросу владельца (RD-HOLIDAY-001) допускается мягкий снег с выключателем в настройках профиля; reduced-motion полностью отключает его. Остальной декор статичен.
5. Без layout shift: reserve space / opacity+transform only.
6. Один фирменный «hero motion» — envelope reveal.

---

## Токены motion

| Token               | Value                              |
| ------------------- | ---------------------------------- |
| `--ease-out`        | `cubic-bezier(0.22, 1, 0.36, 1)`   |
| `--ease-spring`     | `cubic-bezier(0.34, 1.4, 0.64, 1)` |
| `--dur-fast`        | 120ms                              |
| `--dur-mid`         | 220ms                              |
| `--dur-slow`        | 400ms                              |
| `--dur-reveal-step` | 320ms                              |

---

## Каталог (внедрено)

| ID             | Где                  | Поведение                                                                   | Reduced                 |
| -------------- | -------------------- | --------------------------------------------------------------------------- | ----------------------- |
| M-tap          | Buttons              | Scale / slight Y                                                            | Instant color only      |
| M-enter        | Pages / sections     | Fade + Y                                                                    | Instant show            |
| M-step         | Create wizard        | Active step lift / border                                                   | Instant swap            |
| M-badge        | Unread attention     | Soft pulse **once**                                                         | Static badge            |
| M-progress     | Gift / wishes        | Width ease                                                                  | Jump to value           |
| M-seal         | Reveal start         | Seal crack / stamp                                                          | Hide seal, show content |
| M-ribbon       | Reveal               | Untie / slide off                                                           | Skip                    |
| M-flap         | Reveal               | Envelope open + body glow                                                   | Flap opacity down       |
| M-card-in      | Recipient card       | Scale+fade settle                                                           | Instant                 |
| M-sticker      | Invite ticket stamp  | Occasional pop                                                              | Static                  |
| M-toast        | Toasts               | Slide+fade in                                                               | Instant                 |
| M-bubble       | Chat bubbles         | Short fade-up                                                               | Instant                 |
| M-snow         | Global background    | 32 flakes desktop / 18 mobile, 14–32s transform loop; выключатель `ss-snow` | Не монтируется          |
| M-gift-loading | Initial data loading | Коробка качается, крышка подпрыгивает, искры и точки; 1.8s CSS loop         | Статичный SVG и текст   |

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

Ошибки: откат к sealed + toast («Не вышло открыть конверт»).  
Повторный просмотр: короткий version без «сюрприза» → сразу dossier.

---

## Что убрано из MVP motion

- Неконтролируемый snowfall без выключателя (мягкий управляемый снег возвращён в RD-HOLIDAY-001)
- Header bulb twinkle strip
- Continuous logo bob на всех страницах (допустимо редко на auth)
- Infinite badge pulse

---

## Performance

- `transform` / `opacity` only для continuous
- SVG seal предпочтительнее canvas/3D
- Не ставить Three.js / тяжёлые 3D ради конверта
- Нет зависимости `motion` в `apps/web/package.json`
