# Алгоритм жеребьёвки

## Продуктовая модель

Классический **derangement**: случайная перестановка участников без неподвижных точек.

- 1 дарит ровно 1, 1 получает ровно 1
- Self-assignment запрещён
- Взаимные пары разрешены
- n ≥ 3; чётные и нечётные OK
- Исключения — вне v1

## Алгоритм (предпочтительный)

1. Взять упорядоченный список `memberIds` играющих участников (`isPlaying=true`, не left).
2. Скопировать массив.
3. Перемешать **Fisher–Yates** с `crypto.randomInt`.
4. Проверить: ∀ i, `shuffled[i] !== original[i]`.
5. Если есть совпадение — повторить shuffle.
6. Построить пары `original[i] → shuffled[i]`.
7. В транзакции сохранить assignments + side effects.

## Случайность

- Источник: `node:crypto` (`randomInt`), **не** `Math.random`.
- Для равномерности среди derangements: rejection sampling через случайные перестановки корректен; при больших n вероятность «почти derangement» высока, ожидаемое число попыток мало.
- Защита от теоретического infinite loop: maxAttempts (например 1000) + fallback на известный алгоритм построения derangement (cycle shift + random swaps with repair) — зафиксировать в коде и тестах.

## Транзакция use-case `startDraw(gameId)`

```text
BEGIN
  SELECT game FOR UPDATE
  assert status == RECRUITING
  assert no existing assignments for active version
  members = playing members
  if count < 3 → notify organizer, COMMIT/ROLLBACK keep RECRUITING, return typed error
  status = DRAWING
  compute derangement
  INSERT assignments (unique giver/receiver, giver != receiver)
  INSERT conversations (one per assignment)
  deactivate invitations
  status = PREPARING
  write GameEvent
COMMIT
then: enqueue/create notifications (after success)
```

## Параллелизм

- `FOR UPDATE` на строке Game + unique indexes на assignments.
- Второй concurrent start → conflict / wait then «already drawn».

## Автозапуск

Scheduler выбирает games: `status=RECRUITING AND drawAt <= now()`.  
Идемпотентный job key. При n<3 — **одна** фиксация неуспеха на этот `drawAt` (dedupeKey), без retry storm.

## Тесты (обязательные)

- no self
- unique receivers/givers
- even/odd n
- mutual pairs allowed
- n=2 rejected, n=3+ ok
- double start rejected
- concurrent start safe
- assignments atomic with status
