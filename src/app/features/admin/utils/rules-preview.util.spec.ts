import { describe, expect, it } from 'vitest';
import { levelForXp, streakMultiplier, xpForLevel } from './rules-preview.util';

const original = { streakBonusPerDay: 0.05, maxStreakDays: 10, levelFactor: 0.1, coinRate: 0.5, dailyCoinCap: 200, minTaskAgeMinutes: 10, bossReward: 60 };

describe('rules preview', () => {
  it('streakMultiplier applies the bonus and caps it', () => {
    expect(streakMultiplier(0, original)).toBe(1);
    expect(streakMultiplier(5, original)).toBe(1.25);
    expect(streakMultiplier(99, original)).toBe(1.5);
    expect(streakMultiplier(4, { ...original, streakBonusPerDay: 0.1, maxStreakDays: 3 })).toBe(1.3);
  });

  it('levelForXp matches the backend formula', () => {
    expect(levelForXp(0, 0.1)).toBe(1);
    expect(levelForXp(100, 0.1)).toBe(2);
    expect(levelForXp(100, 0.2)).toBe(3);
  });

  it('xpForLevel returns the minimum XP that reaches the level', () => {
    expect(xpForLevel(1, 0.1)).toBe(0);
    expect(xpForLevel(2, 0.1)).toBe(100);
    expect(xpForLevel(5, 0.1)).toBe(1600);
    for (const level of [2, 3, 7, 10]) {
      const xp = xpForLevel(level, 0.13);
      expect(levelForXp(xp, 0.13)).toBeGreaterThanOrEqual(level);
      expect(levelForXp(xp - 1, 0.13)).toBeLessThan(level);
    }
  });
});
