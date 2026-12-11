# Стратегия тестирования

## Приоритет автоматизации

Критическая бизнес-логика и безопасность — не каждый UI-экран.

### Обязательно / высокий приоритет

- Derangement: no self, unique givers/receivers, even/odd, mutual pairs OK
- n < 3 rejection
- Double / concurrent draw
- Transactional integrity draw + status
- Auth session guards
- Invite join rules + race with draw
- Game state transitions
- Recipient secrecy until reveal (API)
- Chat authZ + anonymity DTO/WS
- Mutual pair = two conversations, no link leak
- IDOR на games/chats/assignments

### UI

- Ручные smoke-сценарии по user-flows
- Выборочные e2e на критические пути (auth → create → join → draw → reveal → chat)

### Не требуется

Обязательные тесты на каждый визуальный компонент и мелкий UI-interaction ради coverage %.
