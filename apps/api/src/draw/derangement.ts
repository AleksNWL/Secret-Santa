import { randomInt } from 'node:crypto';

export type DerangementPair<T extends string = string> = {
  giverId: T;
  receiverId: T;
};

export class DerangementError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'DerangementError';
  }
}

/**
 * Classic derangement via Fisher–Yates rejection sampling with crypto RNG.
 * Fallback: Sattolo-like cycle then repair fixed points.
 */
export function createDerangement<T extends string>(
  memberIds: readonly T[],
  options?: { maxAttempts?: number },
): DerangementPair<T>[] {
  const n = memberIds.length;
  if (n < 3) {
    throw new DerangementError('At least 3 participants are required');
  }

  const unique = new Set(memberIds);
  if (unique.size !== n) {
    throw new DerangementError('Member ids must be unique');
  }

  const original = [...memberIds];
  const maxAttempts = options?.maxAttempts ?? 1000;

  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    const shuffled = fisherYates(original);
    if (isDerangement(original, shuffled)) {
      return toPairs(original, shuffled);
    }
  }

  const repaired = buildDerangementFallback(original);
  if (!isDerangement(original, repaired)) {
    throw new DerangementError('Failed to build a derangement');
  }
  return toPairs(original, repaired);
}

export function assertValidAssignmentPairs<T extends string>(
  memberIds: readonly T[],
  pairs: readonly DerangementPair<T>[],
) {
  if (pairs.length !== memberIds.length) {
    throw new DerangementError('Assignment count mismatch');
  }

  const givers = new Set<string>();
  const receivers = new Set<string>();

  for (const pair of pairs) {
    if (pair.giverId === pair.receiverId) {
      throw new DerangementError('Self-assignment is forbidden');
    }
    if (givers.has(pair.giverId) || receivers.has(pair.receiverId)) {
      throw new DerangementError('Giver/receiver uniqueness violated');
    }
    givers.add(pair.giverId);
    receivers.add(pair.receiverId);
  }

  for (const id of memberIds) {
    if (!givers.has(id) || !receivers.has(id)) {
      throw new DerangementError('Not all members are covered');
    }
  }
}

function fisherYates<T>(input: readonly T[]): T[] {
  const arr = [...input];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = randomInt(i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function isDerangement<T>(original: readonly T[], shuffled: readonly T[]) {
  return original.every((id, index) => shuffled[index] !== id);
}

function toPairs<T extends string>(
  original: readonly T[],
  shuffled: readonly T[],
): DerangementPair<T>[] {
  return original.map((giverId, index) => ({
    giverId,
    receiverId: shuffled[index],
  }));
}

/**
 * Fallback construction: random cyclic shift + random 2-cycles with repair.
 * Guarantees a derangement for n >= 2.
 */
function buildDerangementFallback<T extends string>(original: readonly T[]): T[] {
  const n = original.length;
  const result = [...original];

  // Start from a full cycle shift by k in 1..n-1
  const k = randomInt(1, n);
  for (let i = 0; i < n; i += 1) {
    result[i] = original[(i + k) % n];
  }

  // Random adjacent transpositions on the permutation values while keeping derangement
  for (let swap = 0; swap < n * 2; swap += 1) {
    const i = randomInt(n);
    const j = randomInt(n);
    if (i === j) continue;

    const next = [...result];
    [next[i], next[j]] = [next[j], next[i]];
    if (isDerangement(original, next)) {
      for (let idx = 0; idx < n; idx += 1) {
        result[idx] = next[idx];
      }
    }
  }

  // Final repair of any fixed points (should be none after cycle shift)
  for (let i = 0; i < n; i += 1) {
    if (result[i] === original[i]) {
      const j = (i + 1) % n;
      [result[i], result[j]] = [result[j], result[i]];
    }
  }

  return result;
}
