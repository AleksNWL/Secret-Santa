# Анонимные чаты

## Модель

На каждое `DrawAssignment` создаётся ровно один `Conversation` (направление даритель → получатель).

У пользователя в игре до двух диалогов:

| Ключ UX | Смысл | Знание личности |
|---------|-------|-----------------|
| `my_recipient` | Я дарю ему | Да (после reveal) |
| `my_santa` | Мне дарит он | Нет (отображается «Твой Тайный Санта») |

Взаимная пара → **два** conversation, без `linkedConversationId` и без коррелирующих публичных метаданных.

## Активация направлений (защита конверта)

| Направление | Когда доступно |
|-------------|----------------|
| `my_recipient` | После `recipientViewedAt` (иначе API 404/409 typed) |
| `my_santa` | После draw (PREPARING+), **без** раскрытия identity дарителя |

Уведомления о новых сообщениях в `my_santa` не содержат имени дарителя.  
Уведомления по `my_recipient` могут содержать имя получателя только если уже revealed.

## API / WS anonymity rules

Для роли «получатель» в диалоге:

- не отдавать `giverUserId`, `giverMemberId` в client DTO (или отдавать только opaque conversation id);
- display: фиксированная строка «Твой Тайный Санта» + нейтральный avatar placeholder;
- WS events: `conversationId`, `message`, timestamps — без identity дарителя.

Для роли «даритель»:

- получать identity получателя только если reveal выполнен (иначе направление закрыто).

## Функции MVP

- text messages
- history pagination
- unread state
- send status + retry + idempotency key
- report message
- rate limit

## Не в MVP

Voice, calls, attachments, reactions.

## AuthZ

- Только members conversation.
- Organizer **не** bypass.
- Enumeration conversation UUID → 404 без membership.

## Realtime

Рекомендация (OQ-17): Socket.IO rooms = `conversation:{id}` после authZ join.  
REST остаётся source of truth; WS — delivery optimization.
