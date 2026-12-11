# Планировщик

## Технология

`@nestjs/schedule` внутри API-процесса.

При нескольких репликах в будущем понадобится leader election / external queue. **В MVP** — одна реплика API или DB-based advisory lock на job.

## Jobs

| Job | Расписание | Действие |
|-----|------------|----------|
| `draw-due` | каждую минуту | Games с `drawAt<=now` и RECRUITING → startDraw |
| `draw-reminders` | периодически | Уведомления «приближается жеребьёвка» (dedupe) |
| `gift-deadline-reminders` | периодически | Напоминания о дедлайне подготовки |
| `exchange-transition` | каждую минуту | PREPARING → EXCHANGE при `exchangeAt<=now` (если OQ-08) |
| `exchange-reminders` | периодически | Наступление даты вручения |
| `drawing-recovery` | редко | DRAWING без assignments дольше TTL → safe recovery |

## Идемпотентность

- `dedupeKey` для уведомлений.
- Draw job: unique `gameId+drawAt` execution record.
- Повтор после рестарта безопасен (no-op если уже PREPARING).

## n < 3 на drawAt

Один `DRAW_FAILED_NOT_ENOUGH_MEMBERS` notification организатору на данный `drawAt`; статус RECRUITING; **не** ретраить каждую минуту. Повтор — только после изменения `drawAt` или ручного запуска.
