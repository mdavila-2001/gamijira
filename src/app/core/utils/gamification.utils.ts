import { GamificationSettings } from '../models/admin.model';

export const DEFAULT_LEVEL_FACTOR = 0.1;

/** Multiplicador de XP para una racha dada (misma fórmula que el backend). */
export function streakMultiplier(streak: number, settings: GamificationSettings): number {
  const capped = Math.min(Math.max(0, streak), settings.maxStreakDays);
  return Number((1 + capped * settings.streakBonusPerDay).toFixed(2));
}

/** Nivel que corresponde a un XP total (misma fórmula que el backend). */
export function levelForXp(totalXp: number, levelFactor: number = DEFAULT_LEVEL_FACTOR): number {
  if (totalXp <= 0) return 1;
  return Math.floor(levelFactor * Math.sqrt(totalXp)) + 1;
}

/** XP mínimo necesario para alcanzar un nivel. */
export function xpForLevel(level: number, levelFactor: number = DEFAULT_LEVEL_FACTOR): number {
  if (level <= 1 || levelFactor <= 0) return 0;
  let xp = Math.max(0, Math.floor(((level - 1) / levelFactor) ** 2) - 2);
  while (levelForXp(xp, levelFactor) < level) {
    xp += 1;
  }
  return xp;
}

/** Porcentaje (0..100) de avance dentro del nivel actual hacia el siguiente nivel. */
export function levelProgressPercentage(
  totalXp: number,
  currentLevel: number,
  levelFactor: number = DEFAULT_LEVEL_FACTOR
): { currentFloorXp: number; nextLevelXp: number; percentage: number } {
  const safeLevel = Math.max(1, currentLevel);
  const currentFloorXp = xpForLevel(safeLevel, levelFactor);
  const nextLevelXp = xpForLevel(safeLevel + 1, levelFactor);
  const span = Math.max(1, nextLevelXp - currentFloorXp);
  const gainedInLevel = Math.max(0, totalXp - currentFloorXp);
  const percentage = Math.min(100, Math.max(0, Math.round((gainedInLevel / span) * 100)));
  return { currentFloorXp, nextLevelXp, percentage };
}
