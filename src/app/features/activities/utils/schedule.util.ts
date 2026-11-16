import { ProjectActivityItem } from '../../../core/models/activity.model';

const DAY_LABELS: Record<number, string> = {
  1: 'Lun',
  2: 'Mar',
  3: 'Mié',
  4: 'Jue',
  5: 'Vie',
  6: 'Sáb',
  7: 'Dom',
};

/** Texto legible de cuándo se programa una actividad. */
export function describeSchedule(
  activity: Pick<ProjectActivityItem, 'activityType' | 'recurrencePattern' | 'dueDate'>
): string {
  if (activity.activityType === 'ONCE') {
    return `Única: ${activity.dueDate ?? 'sin fecha'}`;
  }
  const pattern = activity.recurrencePattern;
  if (!pattern) return 'Recurrente';
  switch (pattern.freq) {
    case 'DAILY':
      return 'Todos los días';
    case 'WEEKDAYS':
      return 'Lunes a viernes';
    case 'WEEKLY': {
      const days = [...(pattern.days ?? [])].sort((a, b) => a - b).map((d) => DAY_LABELS[d] ?? d);
      return days.length > 0 ? days.join(' · ') : 'Semanal (sin días)';
    }
    default:
      return 'Recurrente';
  }
}
