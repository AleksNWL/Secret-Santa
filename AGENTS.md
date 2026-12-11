# AGENTS.md — точка входа для AI-агентов

Документация — источник истины. История чата её не заменяет.

## Перед любой задачей

1. Прочитай этот файл.
2. Прочитай [docs/development/progress.md](./docs/development/progress.md).
3. Найди задачу в [docs/development/tasks.md](./docs/development/tasks.md).
4. Открой связанные docs (requirements / business-rules / architecture).
5. Проверь зависимости задачи и open questions.
6. Изучи текущий код (когда он появится).
7. Кратко сформулируй план — затем реализуй **только** эту задачу.

## После задачи

1. Критерии приёмки + применимые проверки.
2. Обнови статус в `tasks.md` и `progress.md`.
3. Актуализируй затронутую документацию / ADR при необходимости.
4. Укажи рекомендуемую следующую задачу.
5. **Остановись** и дождись указания человека.

Не отмечай DONE, если acceptance не выполнены или проверки не пройдены.

## Навигация

| Нужно | Документ |
|-------|----------|
| Scope MVP | [docs/product/scope.md](./docs/product/scope.md) |
| Бизнес-правила | [docs/product/business-rules.md](./docs/product/business-rules.md) |
| Lifecycle | [docs/product/game-lifecycle.md](./docs/product/game-lifecycle.md) |
| Open questions | [docs/product/open-questions.md](./docs/product/open-questions.md) |
| Архитектура | [docs/architecture/overview.md](./docs/architecture/overview.md) |
| БД | [docs/architecture/database.md](./docs/architecture/database.md) |
| API | [docs/architecture/api-contracts.md](./docs/architecture/api-contracts.md) |
| Жеребьёвка | [docs/architecture/draw-algorithm.md](./docs/architecture/draw-algorithm.md) |
| Чат / анонимность | [docs/architecture/chat.md](./docs/architecture/chat.md) |
| Security | [docs/architecture/security.md](./docs/architecture/security.md) |
| Roadmap | [docs/development/roadmap.md](./docs/development/roadmap.md) |
| DoD | [docs/development/definition-of-done.md](./docs/development/definition-of-done.md) |

## Жёсткие ограничения

- Одна согласованная задача за итерацию; без scope creep.
- Не реализовывать post-MVP из backlog.
- Не менять бизнес-правила без фиксации решения.
- Frontend не доверенный: security только на backend.
- Не логировать assignments и тела личных сообщений.
- Не стартовать Phase 1 без явного подтверждения владельца продукта.
- Избегай overengineering, временных production-заглушек и ложных DONE.

## Cursor rules

См. `.cursor/rules/` — компактные always-apply + контекстные правила. Подробности подгружай из `docs/`.
