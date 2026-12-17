# Art Direction — Cheeky Santa Redesign

> С 17.12.2026 визуальные решения ниже заменены [ADR-009](../decisions/009-northern-forest.md). Сохраняются управляемый снег и сценарий открытия конверта.

**Исторический статус:** Implemented (Phases 2–6 DONE)
**Дата:** 2026-12-11  
**Логотип-источник:** `apps/web/public/logo.png`  
**Связано:** [redesign-roadmap.md](./redesign-roadmap.md), [design-system.md](./design-system.md), [ADR-008](../decisions/008-cheeky-editorial-ops.md) (current; supersedes ADR-007)

---

## Дополнение 2026-12-11 — RD-HOLIDAY-001

Владелец запросил более новогодний вид со снегом, загрузчик, центрирование desktop-форм и новые кнопки. Это дополнение заменяет прежнее решение об отсутствии снега ниже: управляемый снег на фоне, статичные ёлочные украшения auth/home, SVG-подарок на загрузке, округлые объёмные кнопки. Палитра Cheeky Editorial Ops сохраняется. См. актуальный [ADR-008](../decisions/008-cheeky-editorial-ops.md).

## Phase 0 — Design Audit (кратко)

### Текущее состояние

MVP UI после Phase 9 (ADR-007 **Masked Holly**):

| Слой       | Факт                                                                                             |
| ---------- | ------------------------------------------------------------------------------------------------ |
| Стек       | React 19 + Vite + Tailwind 4 + CSS variables; без Radix/shadcn                                   |
| Токены     | Белый / crimson `#c62828` / pine `#2e7d32` + dark `#140a0a`                                      |
| Шрифты     | Outfit (display) + DM Sans (body), Google Fonts, кириллица ок                                    |
| Компоненты | CSS-классы: `.btn*`, `.field`, `.game-card`, `.envelope*`, `.toast`, `.badge`                    |
| Навигация  | Sticky header (Игры / Присоединиться / Уведомления / Профиль) + footer; нет bottom nav / sidebar |
| Layout     | Единый `max-width: 720px` для всех экранов                                                       |
| Декор      | Глобальный `Snowfall` + гирлянда `festive-lights` в header                                       |
| Motion     | Page enter, envelope flap, badge pulse, logo float; `prefers-reduced-motion` есть                |
| Копирайт   | Нейтральный функциональный русский; brand wordmark «Secret Santa» на EN                          |
| Экраны     | 18 маршрутов (см. [screen-map.md](./screen-map.md)) — все реализованы                            |

### Что сохранить

- Все маршруты, API-контракты, auth/session, anonymity rules.
- Механизм `data-theme` + localStorage `ss-theme`.
- Ассет логотипа Cheeky Santa (`logo.png`).
- API-gated reveal получателя (не раскрывать на FE до ответа сервера).
- Envelope как ключевой мотив события (переработать визуально).
- Skip-link, focus-visible, min hit target 44px как baseline a11y.
- Подход «CSS variables + primitives», без тяжёлых UI-библиотек без нужды.

### Что переработать / заменить

| Элемент                        | Решение                                                                |
| ------------------------------ | ---------------------------------------------------------------------- |
| ADR-007 Masked Holly palette   | Заменить на палитру из логотипа (cream/cherry) — ADR-008 после approve |
| Глобальный snowfall + lights   | Убрать как постоянный слой; точечный декор                             |
| Одинаковый hero + status-block | Stage-aware композиции                                                 |
| Header-only nav                | Mobile bottom nav + desktop dual-zone                                  |
| Outfit + DM Sans               | Editorial display + современный UI grotesk                             |
| Карточки игр / invite          | Invitation / dossier / ticket metaphor                                 |
| Reveal animation               | Многошаговое событие (печать → лента → конверт → карточка)             |
| Tone of Voice                  | Cheeky, не канцелярит                                                  |
| Лого на каждом экране          | Только auth / empty / brand moments                                    |

### Основные проблемы UX/UI

1. **Идентичность размыта:** белый «holly» фон не совпадает с кремово-вишнёвым логотипом.
2. **Дешёвый holiday-слой:** бесконечный снег + гирлянда = шаблонный NY-сайт.
3. **Одна композиция на всё:** почти каждый экран = H1 + lede + одна/несколько `status-block`.
4. **Hub как admin dump:** даты, счётчики, CTA и invite свалены в блоки без эмоциональной иерархии.
5. **Нет stage-aware UI:** статусы игры меняют текст, но не layout.
6. **Desktop = узкая колонка:** нет editorial dual-column / rail.
7. **Приглашение не shareable:** mono URL в блоке, не «билет».
8. **Reveal слабый:** один rotateX flap + toast.
9. **Компонентная система тонкая:** нет countdown, stepper visual, avatar group, empty illustrations, sheet.
10. **Копирайт нейтральный:** не передаёт Cheeky Santa.

Полный inventory: [redesign-progress.md](./redesign-progress.md) § Audit inventory.

---

## Три концепции

### A. Christmas Editorial

**Суть:** современная праздничная полиграфия — открытка, газета праздника, тёплая бумага.

| Аспект      | Решение                                                                                                     |
| ----------- | ----------------------------------------------------------------------------------------------------------- |
| Палитра     | Warm Cream фон, Deep Cherry / Christmas Red акценты, Ink текст, золото sparingly                            |
| Типографика | Display serif/soft-serif (Playfair Display или Unbounded для кириллицы-friendly display) + Manrope/Onest UI |
| Композиция  | Асимметрия, крупные заголовки рядом с компактными meta-колонками, перфорация, «поля» открытки               |
| Компоненты  | Мягкие радиусы 8–12px; кнопки с «печатным» character (не capsulae everywhere); surfaces как бумага          |
| Графика     | Ленты, бирки, штампы, тонкие снежинки как орнамент (не анимация), геометрические звёзды                     |
| Motion      | Мягкие page fades, ink-stamp appear, ribbon untie на ключевых CTA                                           |
| +           | Ближе всего к «Behance holiday product»; отлично для light theme; читаемость                                |
| −           | Может уйти в «дорогой бренд журнала» без playful; dark theme нужно проектировать отдельно, не инверсией     |

### B. Santa Undercover

**Суть:** секретная рождественская операция — маски, досье, печати, конверты. Прямое продолжение логотипа.

| Аспект      | Решение                                                                                             |
| ----------- | --------------------------------------------------------------------------------------------------- |
| Палитра     | Deep Cherry / Ink доминанта в dark; cream surfaces в light; красный как CTA и seal                  |
| Типографика | Display с характером (Unbounded / Golos Display vibe) + геометрический grotesk                      |
| Композиция  | «Досье» и «секретное письмо»; stamped meta; classified-style labels только как декор (не UI jargon) |
| Компоненты  | Резче: stamp buttons, wax seal progress, envelope cards; меньше soft SaaS                           |
| Графика     | Маска, сургуч, конверт, секретная бирка; Cheeky Santa — agent mark                                  |
| Motion      | Seal crack, envelope open, dossier flip; камерный dark ambient                                      |
| +           | Максимально узнаваемо по лого; сильнейший emotional peak на reveal; отличная dark theme             |
| −           | Риск «шпионского UI» / перегруза метафорами; light theme может стать слишком красной                |

### C. Playful Christmas

**Суть:** молодёжная holiday-эстетика — наклейки, асимметрия, яркие акценты, sticker energy.

| Аспект      | Решение                                                                      |
| ----------- | ---------------------------------------------------------------------------- |
| Палитра     | Cream + Red + Blush Pink + Gold accents; зелёный точечно                     |
| Типографика | Жирный display grotesk (Unbounded), UI Onest/Manrope; крупные numeric        |
| Композиция  | Сдвинутые блоки, diagonal accents, sticker clusters у CTA                    |
| Компоненты  | Нестандартные формы кнопок для hero CTA; tag-like chips sparingly            |
| Графика     | Стикеры, маски-наклейки, gift tags; больше illustration moments              |
| Motion      | Springy taps, sticker pop-in, wobble decor (ограниченно)                     |
| +           | Сильнее всего для 18–30; «хочется пригласить друзей»; энергия                |
| −           | Легко скатиться в детское / clutter; сложнее сдержанный org panel и settings |

---

## Рекомендация: **Hybrid — «Cheeky Editorial Ops»**

**Основа:** B (Santa Undercover) + **поверхности/типографика** A (Christmas Editorial) + **дозированный playful** C на emotional peaks.

| Слой                                                | Источник          |
| --------------------------------------------------- | ----------------- |
| Бренд / dark / reveal / chats anonymity             | Undercover        |
| Light theme / home / create / invite ticket         | Editorial         |
| Empty states / invite share / create CTA / stickers | Playful (точечно) |

**Почему:**

1. Логотип уже Undercover (mask + cherry + cream) — игнорировать это нельзя.
2. Editorial даёт «дизайнерский продукт», а не SPA с красными кнопками.
3. Playful нужен для вирусности приглашений и first impression, но не как весь UI.
4. Избегаем трёх отдельных «тем продукта» в одном приложении — один язык, разные интенсивности.

**Не делаем:** чистый Playful everywhere; чистый noir spy-dashboard; возврат к белому Masked Holly.

После approve → ADR-008 supersedes ADR-007; реализация с Phase 2 ([redesign-roadmap.md](./redesign-roadmap.md)).

---

## Предлагаемая цветовая система (из лого)

### Brand raw

| Name           | Hex       | Роль в лого                         |
| -------------- | --------- | ----------------------------------- |
| Deep Cherry    | `#98091F` | Фон знака                           |
| Christmas Red  | `#D51F36` | Шапка                               |
| Warm Cream     | `#FFF4E6` | Борода / глаза / pom                |
| Ink            | `#261D20` | Маска                               |
| Blush Pink     | `#F5C8D5` | Доп. акцент (не в лого — companion) |
| Pine Green     | `#173D32` | Доп. акцент                         |
| Champagne Gold | `#E4BD78` | Доп. акцент                         |

### Semantic tokens (proposal)

| Token            | Light                    | Dark                                |
| ---------------- | ------------------------ | ----------------------------------- |
| background       | Warm Cream `#FFF4E6`     | Ink-deep `#1A1012` / near `#14080A` |
| surface          | `#FFF9F0`                | `#241418`                           |
| surface-elevated | `#FFFFFF`                | `#2E1A1F`                           |
| primary          | Christmas Red `#D51F36`  | `#E84555`                           |
| primary-hover    | `#BE1A2F`                | `#F0626E`                           |
| primary-pressed  | Deep Cherry `#98091F`    | `#C6283A`                           |
| secondary        | Pine `#173D32`           | `#2F6B58`                           |
| accent           | Champagne Gold `#E4BD78` | `#E4BD78`                           |
| accent-soft      | Blush `#F5C8D5`          | `#5A3340`                           |
| text-primary     | Ink `#261D20`            | `#FFF4E6`                           |
| text-secondary   | `#5C4A4E`                | `#D4C0C4`                           |
| text-muted       | `#8A7579`                | `#A89296`                           |
| border           | `#E8D5C8`                | `#3D282C`                           |
| focus            | Pine / Gold ring         | Gold `#E4BD78`                      |
| success          | Pine `#173D32`           | `#3D9B7A`                           |
| warning          | Gold deep `#B8863A`      | `#E4BD78`                           |
| error            | `#A01028`                | `#FF8A95`                           |
| disabled         | cream-muted / 40%        | cherry-muted / 40%                  |
| overlay          | `Ink / 45%`              | `Ink / 70%`                         |

Контраст проверить на WCAG AA для текста и primary CTA. Детали — [design-system.md](./design-system.md).

---

## Типографика (proposal)

| Role            | Рекомендация                                                      | Заметки                              |
| --------------- | ----------------------------------------------------------------- | ------------------------------------ |
| Display         | **Unbounded** или **Golos Text** bold для кириллицы-first display | Эмоциональные H1; не на каждый экран |
| Page / section  | Unbounded semi / Manrope                                          | Иерархия, не один size               |
| Body / UI       | **Manrope** или **Onest**                                         | Отличная кириллица                   |
| Caption / label | Manrope medium, tracking чуть шире                                | Meta, даты                           |
| Button          | Manrope semi-bold                                                 |                                      |
| Numeric display | Tabular nums + Unbounded/Manrope                                  | Countdown, budget, member counts     |

**Выбрано (RD-DS-002):** Unbounded + Manrope. Playfair/Golos отклонены для MVP identity.

**Не использовать:** рождественские decorative fonts, Inter/Roboto/Arial как основу.

---

## Принципы композиции

1. **Один эмоциональный якорь на экран** — остальное спокойно.
2. **Контраст:** expressive block ↔ functional tools.
3. **Не всё в карточках** — часть контента на фоне-бумаге.
4. **Stage-aware layout** для game hub (recruiting ≠ preparing ≠ exchange ≠ done).
5. **Метафора с назначением:** конверт = reveal; билет = invite; письмо = wishes; досье = recipient.
6. **Декор sparingly** — орнамент поддерживает, не шумит.
7. **Mobile и desktop — разные композиции**, общий язык.
8. **Логотип — редкий гость**, не wallpaper.

---

## Навигация (proposal)

### Mobile

- **Bottom nav (auth):** Игры · Создать · События · Профиль (Join — в home CTA / desktop «Код»).
- **Внутри игры:** sticky tabs — Обзор · Пожелания · Чаты · Конверт · Управление (org).
- Topbar: mark + theme (на desktop у authed скрыт — есть rail).

### Desktop (≥1024)

- **Левый rail** (узкий): brand mark, games, notifications, profile, theme.
- **Main stage** шире (до ~960–1120), иногда dual-column (hero + side meta).
- Game context: horizontal tabs под title, не дублировать global nav.

### Сохранить

Маршруты без ломки deep-links; `return_to` для invite→auth.

---

## Ключевые экраны — идеи (Phase 3 preview)

| Экран              | Направление                                                                                               |
| ------------------ | --------------------------------------------------------------------------------------------------------- |
| Auth               | Полноэкранная «открытка»: cream поле, крупный лого один раз, одна фраза, один CTA Яндекс ID; без snowfall |
| Home empty         | Editorial welcome + два пути (создать / код) + короткий «как это работает» в 3 шага без карточек-дашборда |
| Home list          | Активная игра = invitation card (дата, countdown, attention); архив спокойнее                             |
| Game hub pre-draw  | Ожидание: countdown, компания участников, invite ticket, wishes progress                                  |
| Game hub post-draw | Секретный конверт как hero; прогресс подарка вторичен                                                     |
| Reveal             | Seal → ribbon → open → recipient card → CTA к wishes/chat; reduced-motion path                            |

---

## Открытые вопросы (дизайн)

См. [redesign-roadmap.md](./redesign-roadmap.md) § Risks & open questions.

Главные: финальный display-шрифт; нужен ли Motion library (motion/react) vs CSS/SVG; объём sticker SVG set; EN vs RU wordmark в chrome.
