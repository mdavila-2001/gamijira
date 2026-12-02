import { describe, expect, it } from 'vitest';
import { displayedXp } from './xp-display.util';

describe('displayedXp', () => {
  it('una actividad pendiente muestra el XP que promete', () => {
    expect(displayedXp({ status: 'PENDING', xpEarned: 0, xpReward: 50 })).toBe(50);
    expect(displayedXp({ status: 'IN_PROGRESS', xpEarned: 0, xpReward: 50 })).toBe(50);
  });

  it('una completada muestra lo realmente ganado, con el multiplicador de racha', () => {
    expect(displayedXp({ status: 'COMPLETED', xpEarned: 52, xpReward: 50 })).toBe(52);
  });

  it('una completada sin recompensa muestra 0, no el XP prometido', () => {
    expect(displayedXp({ status: 'COMPLETED', xpEarned: 0, xpReward: 50 })).toBe(0);
  });
});
