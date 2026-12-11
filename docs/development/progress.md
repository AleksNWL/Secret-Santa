# Progress

**Обновлено:** 2026-12-11  
**Текущая фаза:** Phase 10 — Full Product Redesign  
**Статус фазы:** базовый redesign **DONE** (Phases 0–6); RD-HOLIDAY-001 **REVIEW**

## Сводка

| Phase            | Статус | Задачи DONE / всего |
| ---------------- | ------ | ------------------- |
| 0–9 MVP          | DONE   | 75 / 75             |
| 10 Full Redesign | DONE   | 22 / ~22            |

## Сейчас

- RD-HOLIDAY-003 DONE: иконки проверены в light/dark и 40/24/16px; исправлены конверт, маска, бант, симметрия снежинки, отверстие бирки, бантик подарка и tone ёлки. Переключатель снега перенесён в настройки профиля (общий SnowSettings, `ss-snow`), плавающая плашка удалена. Scrollbars скрыты без отключения прокрутки; PageUp проверен. TypeScript/build/lint, toggle/reload/Space и mobile overflow прошли.

- RD-HOLIDAY-002 DONE: seal заменён на tree во всех BrandIcon-вызовах; зелёная ёлка со звездой и игрушками. TypeScript/build/lint и визуальный просмотр dev-preview прошли. Постоянный переключатель впоследствии перенесён в настройки (RD-HOLIDAY-003).

- Cheeky Editorial Ops полностью в коде и docs (ADR-008).
- Motion: CSS/SVG only; Masked Holly retired as current.
- RD-HOLIDAY-001: реализованы управляемый снег, статичные ёлочные украшения auth/home, SVG gift-loader на загрузках, центрированные формы и обновлённые кнопки.
- Проверки web typecheck/lint/build и diff-check прошли. Визуально проверены `/join` (390/1440px, обе темы), loader на dev-preview, выключатель снега с reload.
- REVIEW: API недоступен из браузера (`Failed to fetch`), поэтому auth/home и авторизованные формы требуют финального просмотра; reduced-motion проверен по коду. Build предупреждает о JS chunk >500kB.

## Следующий шаг

Рекомендуемая следующая задача: восстановить доступ браузера к API и завершить визуальное ревью RD-HOLIDAY-001 на auth/home и авторизованных формах. Новую задачу не начинать без указания владельца.

- INVITE-FIX-001 — REVIEW: локально исправлены обнаруженные проблемы перехода к приглашению и переключения кнопки на последнем шаге; web build/lint прошли. Необходимо проверить в продакшене ссылку, OAuth/onboarding, вступление и wizard; изменения не развёрнуты.
