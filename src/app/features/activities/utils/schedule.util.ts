import {
  ProjectActivityItem,
  RecurrenceFrequency,
  RecurrencePattern,
} from '../../../core/models/activity.model';

const DAY_LABELS: Record<number, string> = {
  1: 'Lun',
  2: 'Mar',
  3: 'Mié',
  4: 'Jue',
  5: 'Vie',
  6: 'Sáb',
  7: 'Dom',
};

const ascending = (a: number, b: number): number => a - b;

const SCHEDULE_FORMATTERS: Record<
  RecurrenceFrequency,
  (pattern: RecurrencePattern) => string
> = {
  DAILY: () => 'Todos los días',
  WEEKDAYS: () => 'Lunes a viernes',
  WEEKLY: (pattern) => {
    const days = [...(pattern.days ?? [])]
      .sort(ascending)
      .map((d) => DAY_LABELS[d] ?? d);
    return days.length > 0 ? days.join(' · ') : 'Semanal (sin días)';
  },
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
  const formatter: ((p: RecurrencePattern) => string) | undefined =
    SCHEDULE_FORMATTERS[pattern.freq];
  return formatter ? formatter(pattern) : 'Recurrente';
}
