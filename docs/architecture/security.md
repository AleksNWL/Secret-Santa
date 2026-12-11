# Безопасность

Frontend **не** является доверенной стороной.

## AuthZ checklist

На каждое защищённое действие:

1. Валидная сессия
2. Пользователь — член игры / участник диалога / организатор — по роли
3. Статус игры допускает действие
4. DTO не содержит лишних полей

## Угрозы и меры

| Угроза | Мера |
|--------|------|
| IDOR game/chat/assignment | Membership checks; opaque IDs; 404 для чужих ресурсов |
| Утечка получателя до reveal | Отдельный endpoint; field-level omission; никаких assignments в game hub DTO |
| Утечка анонимного Санты | Conversation DTO без real identity для receiver side |
| Связь взаимных пар | Нет cross-links в API/WS |
| Перебор invite codes | Rate limit + generic errors + unguessable tokens |
| Повторный draw | DB lock + unique constraints |
| XSS в чате | Plain text; escape на клиенте; CSP |
| CSRF | Cookie policy + CSRF strategy |
| XSS в profile/wishes | Sanitize/escape; не рендерить HTML |
| Session theft | Secure cookies; rotate on login; revoke |
| Brute force / spam | Rate limit auth, join, messages |
| Log leakage | Не логировать assignments, message bodies, OAuth tokens |
| Secret storage | Env / secret manager; не в git |

## Анонимность vs оператор

| Уровень | Обещание |
|---------|----------|
| Между участниками | Технические меры API/WS |
| Оператор сервиса | Имеет технический доступ к БД; это не «участникская анонимность» |
| Абсолютная анонимность | Не обещаем (самораскрытие текстом) |

## Персональные данные (РФ)

- Обработка ПДн: имя, аватар, идентификатор Яндекс, содержимое wishes/chat.
- Нужны политика конфиденциальности и согласие (OQ-19) — **без выдуманных юридических гарантий**.
- Право на удаление — процедура удаления аккаунта (OQ-13).
- Рекомендация: хранение и инфраструктура с учётом применимого права; финальная юр. оценка — вне компетенции этого документа.

## Rate limiting (минимум)

- Auth start/callback
- Invite preview/join by code
- Message send
- Draw trigger (org)

## Security tests (приоритет)

См. [../development/testing-strategy.md](../development/testing-strategy.md).
