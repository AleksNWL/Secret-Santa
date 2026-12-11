# Карта экранов

Актуальные маршруты + направление редизайна. **Маршруты не меняем** без необходимости.

| ID | Экран | Route | Цель UX | Redesign direction | Статус UI |
|----|-------|-------|---------|--------------------|-----------|
| S-AUTH | Вход | `/auth` | Яндекс ID | Postcard / brand-first, 1 CTA, без снега | Exists — redesign |
| S-ONB | Onboarding | `/onboarding` | Имя + аватар | Короткая «операция началась», не форма-анкета | Exists |
| S-HOME-EMPTY | Главная пустая | `/games` | Создать / join | Emotional welcome, не dashboard zeros | Exists |
| S-HOME | Главная список | `/games` | Активные игры | Invitation cards + attention + countdown | Exists |
| S-ARCHIVE | Архив | `/games?filter=archived` | Завершённые | Спокойный список / «история миссий» | Exists |
| S-CREATE | Wizard | `/games/create` | Создание | Формирующееся приглашение по шагам | Exists |
| S-CREATE-DONE | Invite share | hub / sheet | Шаринг | Ticket / letter screenshot-ready | Partial (в hub) |
| S-JOIN-CODE | Код | `/join` | Ввод кода | Не «техническая форма» | Exists |
| S-JOIN-PREVIEW | Превью | `/join/:token` | Confirm | Персональное приглашение | Exists |
| S-GAME-HUB | Хаб | `/games/:id` | Stage hub | **Stage-aware** layouts | Exists — priority |
| S-WISHES | Пожелания | `/games/:id/wishes` | Анкета | Письмо Санте + compact wishlist | Exists |
| S-ENVELOPE | Конверт | `/games/:id/recipient` | Reveal | Фирменная multi-step анимация | Exists — priority |
| S-RECIPIENT | Получатель | same | Досье | Secret festive dossier | Exists |
| S-CHATS | Список чатов | `/games/:id/chats` | 2 направления | Visual split Santa / Recipient | Exists |
| S-CHAT | Диалог | `/games/:id/chats/:id` | Переписка | Secret thread, readable bubbles | Exists |
| S-MANAGE | Org panel | `/games/:id/manage` | Draw / members | Functional + brand, не CRM | Exists |
| S-SETTINGS | Настройки игры | `/games/:id/settings` | Org edit | Спокойнее, тот же язык | Exists |
| S-NOTIF | Уведомления | `/notifications` | Inbox | Иерархия важности событий | Exists |
| S-PROFILE | Профиль | `/profile` | Данные | Спокойный festive | Exists |
| S-PROFILE-SET | Аккаунт | `/profile/settings` | Logout / delete | Утилитарно + ясность | Exists |
| S-LEGAL-P | Privacy | `/privacy` | Legal | Typography-led, без декора-шума | Exists |
| S-LEGAL-T | Terms | `/terms` | Legal | Same | Exists |
| S-DS-PREVIEW | Design system | `/dev/design-system` | Dev only | Tokens + primitives gallery | DONE (DEV) |

Необязательные отдельные pages: draw confirm, gift pickers, share invite — modal / bottom sheet.

Состояния: [screen-states.md](./screen-states.md).  
UX principles: [ux-overview.md](./ux-overview.md).
