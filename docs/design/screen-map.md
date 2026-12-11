# Карта экранов

| ID | Экран | Route / контейнер | Цель |
|----|-------|-------------------|------|
| S-AUTH | Вход | `/auth` | Старт Яндекс ID |
| S-ONB | Onboarding | `/onboarding` | Имя, аватар |
| S-HOME-EMPTY | Главная пустая | `/games` | Создать / присоединиться |
| S-HOME | Главная со списком | `/games` | Активные игры, CTA, archive link |
| S-CREATE | Wizard создания | `/games/create` | Пошаговое создание |
| S-CREATE-DONE | Invite share | sheet на create/hub | Ссылка и код |
| S-JOIN-CODE | Ввод кода | `/join` | Присоединение |
| S-JOIN-PREVIEW | Превью приглашения | `/join/:token` | Confirm join |
| S-GAME-HUB | Хаб игры | `/games/:id` | Этап, countdown, primary CTA |
| S-WISHES | Анкета + wishlist | `/games/:id/wishes` | Заполнение пожеланий |
| S-ENVELOPE | Секретный конверт | `/games/:id/recipient` | Reveal |
| S-RECIPIENT | Получатель | тот же route | Wishes получателя + CTA чат |
| S-CHATS | Список чатов | `/games/:id/chats` | Два направления |
| S-CHAT | Диалог | `/games/:id/chats/:chatId` | Переписка |
| S-MANAGE | Панель org | `/games/:id/manage` | Участники, прогресс, draw |
| S-SETTINGS | Настройки игры | `/games/:id/settings` | Org settings |
| S-NOTIF | Уведомления | `/notifications` | Центр |
| S-PROFILE | Профиль | `/profile` | Данные |
| S-PROFILE-SET | Настройки аккаунта | `/profile/settings` | Logout, delete |
| S-ARCHIVE | Архив | `/games?filter=archived` | Завершённые |

Не обязательны отдельные pages: draw confirm, gift status pickers, share invite — modal / bottom sheet.
