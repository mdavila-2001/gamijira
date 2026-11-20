import { GamificationSettings } from '../models/admin.model';

export const DEFAULT_LEVEL_FACTOR = 0.1;

const clamp =
  (min: number, max: number) =>
  (value: number): number =>
    Math.min(max, Math.max(min, value));

const findMinXp = (candidate: number, level: number, levelFactor: number): number =>
  levelForXp(candidate, levelFactor) >= level
    ? candidate
    : findMinXp(candidate + 1, level, levelFactor);

/** Multiplicador de XP para una racha dada (misma fórmula que el backend). */
export function streakMultiplier(streak: number, settings: GamificationSettings): number {
  const capped = clamp(0, settings.maxStreakDays)(streak);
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
  const estimate = Math.max(0, Math.floor(((level - 1) / levelFactor) ** 2) - 2);
  return findMinXp(estimate, level, levelFactor);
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
  const percentage = clamp(0, 100)(Math.round((gainedInLevel / span) * 100));
  return { currentFloorXp, nextLevelXp, percentage };
}
