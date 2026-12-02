import { ActivityItem } from '../../../core/models/activity.model';

/**
 * XP que se muestra en una actividad: lo realmente ganado si ya se completó
 * (puede ser 0 si se completó sin recompensa) y, si no, lo que promete ganar.
 */
export function displayedXp(activity: Pick<ActivityItem, 'status' | 'xpEarned' | 'xpReward'>): number {
  return activity.status === 'COMPLETED' ? activity.xpEarned : activity.xpReward;
}
