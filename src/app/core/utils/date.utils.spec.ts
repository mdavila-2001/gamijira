import { describe, expect, it } from 'vitest';
import { todayUtc, toIsoDate } from './date.utils';

describe('date.utils', () => {
  it('toIsoDate formats using UTC', () => {
    expect(toIsoDate(new Date('2026-11-16T00:30:00Z'))).toBe('2026-11-16');
  });

  it('todayUtc returns the UTC day even when the local day is different', () => {
    // 2026-11-17T01:00Z es 2026-11-16 21:00 en Bolivia (UTC-4)
    expect(todayUtc(new Date('2026-11-17T01:00:00Z'))).toBe('2026-11-17');
  });
});
