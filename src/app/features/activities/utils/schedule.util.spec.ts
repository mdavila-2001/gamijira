import { describe, expect, it } from 'vitest';
import { describeSchedule } from './schedule.util';

describe('describeSchedule', () => {
  it('describes a ONCE activity with its due date', () => {
    expect(describeSchedule({ activityType: 'ONCE', recurrencePattern: null, dueDate: '2026-11-20' })).toBe(
      'Única: 2026-11-20'
    );
  });

  it('describes daily and weekday patterns', () => {
    expect(describeSchedule({ activityType: 'RECURRING', recurrencePattern: { freq: 'DAILY' }, dueDate: null })).toBe(
      'Todos los días'
    );
    expect(
      describeSchedule({ activityType: 'RECURRING', recurrencePattern: { freq: 'WEEKDAYS' }, dueDate: null })
    ).toBe('Lunes a viernes');
  });

  it('describes weekly patterns with sorted day names', () => {
    expect(
      describeSchedule({
        activityType: 'RECURRING',
        recurrencePattern: { freq: 'WEEKLY', days: [5, 1, 3] },
        dueDate: null,
      })
    ).toBe('Lun · Mié · Vie');
  });
});
