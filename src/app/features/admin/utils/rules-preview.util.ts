import { GamificationSettings } from '../../../core/models/admin.model';

/** Multiplicador de XP para una racha dada (misma fórmula que el backend). */
export function streakMultiplier(streak: number, settings: GamificationSettings): number {
  const capped = Math.min(Math.max(0, streak), settings.maxStreakDays);
  return Number((1 + capped * settings.streakBonusPerDay).toFixed(2));
}

/** Nivel que corresponde a un XP total (misma fórmula que el backend). */
export function levelForXp(totalXp: number, levelFactor: number): number {
  if (totalXp <= 0) return 1;
  return Math.floor(levelFactor * Math.sqrt(totalXp)) + 1;
}

/** XP mínimo necesario para alcanzar un nivel. */
export function xpForLevel(level: number, levelFactor: number): number {
  if (level <= 1 || levelFactor <= 0) return 0;
  let xp = Math.max(0, Math.floor(((level - 1) / levelFactor) ** 2) - 2);
  while (levelForXp(xp, levelFactor) < level) {
    xp += 1;
  }
  return xp;
}
