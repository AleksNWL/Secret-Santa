# Secret Santa — Документация

Документация — **основной источник истины** для продукта, архитектуры и разработки. История чата не заменяет актуальные документы.

## Навигация

| Раздел | Назначение |
|--------|------------|
| [product/](./product/) | Продукт, требования, бизнес-правила, сценарии |
| [architecture/](./architecture/) | Архитектура, стек, API, БД, безопасность |
| [design/](./design/) | UX, redesign, art direction, design-system, motion, ToV |
| [development/](./development/) | Roadmap, задачи, прогресс, DoD, тесты |
| [decisions/](./decisions/) | Зафиксированные архитектурные и продуктовые решения (ADR) |

## Источники истины

| Вопрос | Документ |
|--------|----------|
| Что входит в MVP? | [product/scope.md](./product/scope.md) |
| Бизнес-правила | [product/business-rules.md](./product/business-rules.md) |
| Жизненный цикл игры | [product/game-lifecycle.md](./product/game-lifecycle.md) |
| Открытые вопросы | [product/open-questions.md](./product/open-questions.md) |
| Стек и архитектура | [architecture/overview.md](./architecture/overview.md) |
| Модель данных | [architecture/database.md](./architecture/database.md) |
| API | [architecture/api-contracts.md](./architecture/api-contracts.md) |
| Жеребьёвка | [architecture/draw-algorithm.md](./architecture/draw-algorithm.md) |
| Безопасность | [architecture/security.md](./architecture/security.md) |
| Текущий статус | [development/progress.md](./development/progress.md) |
| Задачи | [development/tasks.md](./development/tasks.md) |
| Roadmap | [development/roadmap.md](./development/roadmap.md) |
| Порядок работы агента | [../AGENTS.md](../AGENTS.md) |
| Редизайн (прогресс) | [design/redesign-progress.md](./design/redesign-progress.md) |
| Art direction | [design/art-direction.md](./design/art-direction.md) |

## Принципы сопровождения

1. Не дублируй требования между файлами — ссылайся.
2. Значимые решения фиксируй в `decisions/` и обновляй связанные docs.
3. После каждой завершённой задачи обновляй `tasks.md` и `progress.md`.
4. Несогласованные решения — только в `open-questions.md`, не в «утверждённых» правилах.
