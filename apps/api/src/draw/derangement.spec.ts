import { describe, expect, it } from 'vitest';
import {
  assertValidAssignmentPairs,
  createDerangement,
  DerangementError,
} from './derangement';

describe('createDerangement', () => {
  it('rejects fewer than 3 members', () => {
    expect(() => createDerangement(['a', 'b'])).toThrow(DerangementError);
  });

  it('rejects duplicate ids', () => {
    expect(() => createDerangement(['a', 'b', 'a'])).toThrow(DerangementError);
  });

  it('produces valid derangement for n=3', () => {
    const ids = ['a', 'b', 'c'] as const;
    const pairs = createDerangement(ids);
    assertValidAssignmentPairs(ids, pairs);
    expect(pairs.every((p) => p.giverId !== p.receiverId)).toBe(true);
  });

  it('works for even and odd group sizes', () => {
    for (const n of [3, 4, 5, 6, 7, 11]) {
      const ids = Array.from({ length: n }, (_, i) => `m${i}`);
      const pairs = createDerangement(ids);
      assertValidAssignmentPairs(ids, pairs);
    }
  });

  it('allows mutual pairs', () => {
    // Run enough times that a mutual pair is statistically likely for n=4,
    // but assert only structural validity each time.
    let sawMutual = false;
    const ids = ['a', 'b', 'c', 'd'];
    for (let i = 0; i < 200; i += 1) {
      const pairs = createDerangement(ids);
      assertValidAssignmentPairs(ids, pairs);
      const map = new Map(pairs.map((p) => [p.giverId, p.receiverId]));
      for (const [giver, receiver] of map) {
        if (map.get(receiver) === giver) {
          sawMutual = true;
        }
      }
    }
    expect(sawMutual).toBe(true);
  });

  it('never assigns self across many runs', () => {
    const ids = Array.from({ length: 8 }, (_, i) => `u${i}`);
    for (let i = 0; i < 100; i += 1) {
      const pairs = createDerangement(ids);
      for (const pair of pairs) {
        expect(pair.giverId).not.toBe(pair.receiverId);
      }
      const receivers = pairs.map((p) => p.receiverId);
      expect(new Set(receivers).size).toBe(ids.length);
    }
  });
});
