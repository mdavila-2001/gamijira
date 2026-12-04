import { describe, expect, it } from 'vitest';
import { addDaysUtc, buildDayOptions, describeDay, describeDayOf, MAX_ADVANCE_DAYS, todayUtc, toIsoDate } from './date.utils';

describe('date.utils', () => {
  it('toIsoDate formats using UTC', () => {
    expect(toIsoDate(new Date('2026-11-16T00:30:00Z'))).toBe('2026-11-16');
  });

  it('todayUtc returns the UTC day even when the local day is different', () => {
    expect(todayUtc(new Date('2026-11-17T01:00:00Z'))).toBe('2026-11-17');
  });

  it('addDaysUtc cruza meses y años', () => {
    expect(addDaysUtc('2026-12-30', 3)).toBe('2027-01-02');
    expect(addDaysUtc('2026-12-04', -4)).toBe('2026-11-30');
  });

  it('buildDayOptions da hoy, mañana y el resto de la ventana con día de la semana', () => {
    const days = buildDayOptions('2026-12-04');
    expect(days).toHaveLength(MAX_ADVANCE_DAYS + 1);
    expect(days[0]).toEqual({ iso: '2026-12-04', label: 'Hoy', detail: '4 dic' });
    expect(days[1]).toEqual({ iso: '2026-12-05', label: 'Mañana', detail: '5 dic' });
    expect(days[2]).toEqual({ iso: '2026-12-06', label: 'Dom', detail: '6 dic' });
    expect(days.at(-1)?.iso).toBe('2026-12-11');
  });

  it('describeDay habla en lenguaje natural', () => {
    expect(describeDay('2026-12-04', '2026-12-04')).toBe('hoy');
    expect(describeDay('2026-12-05', '2026-12-04')).toBe('mañana');
    expect(describeDay('2026-12-07', '2026-12-04')).toBe('el lun 7 dic');
  });

  it('describeDayOf contrae "de el" en "del"', () => {
    expect(describeDayOf('2026-12-05', '2026-12-04')).toBe('de mañana');
    expect(describeDayOf('2026-12-07', '2026-12-04')).toBe('del lun 7 dic');
  });
});
