export function toIsoDate(date: Date): string {
  return date.toISOString().substring(0, 10);
}

export function todayUtc(now: Date = new Date()): string {
  return toIsoDate(now);
}

/** Hasta cuántos días por delante se pueden ver y adelantar tareas (igual que el backend). */
export const MAX_ADVANCE_DAYS = 7;

const WEEKDAYS_SHORT = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
const MONTHS_SHORT = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

export function addDaysUtc(isoDate: string, days: number): string {
  const date = new Date(`${isoDate}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return toIsoDate(date);
}

export interface DayOption {
  iso: string;
  /** "Hoy", "Mañana" o el día de la semana abreviado. */
  label: string;
  /** Día del mes y mes abreviado, por ejemplo "8 dic". */
  detail: string;
}

/** Hoy y los días que se pueden adelantar, en UTC. */
export function buildDayOptions(today: string, aheadDays: number = MAX_ADVANCE_DAYS): DayOption[] {
  return Array.from({ length: aheadDays + 1 }, (_, offset) => {
    const iso = addDaysUtc(today, offset);
    const date = new Date(`${iso}T00:00:00Z`);
    const label = offset === 0 ? 'Hoy' : offset === 1 ? 'Mañana' : WEEKDAYS_SHORT[date.getUTCDay()];
    return { iso, label, detail: `${date.getUTCDate()} ${MONTHS_SHORT[date.getUTCMonth()]}` };
  });
}

/** Texto para encabezados: "hoy", "mañana" o "el lun 8 dic" (para usar tras "para"). */
export function describeDay(iso: string, today: string): string {
  if (iso === today) return 'hoy';
  if (iso === addDaysUtc(today, 1)) return 'mañana';
  const date = new Date(`${iso}T00:00:00Z`);
  return `el ${WEEKDAYS_SHORT[date.getUTCDay()].toLowerCase()} ${date.getUTCDate()} ${MONTHS_SHORT[date.getUTCMonth()]}`;
}

/** Lo mismo tras "de", con la contracción: "de hoy", "de mañana" o "del lun 8 dic". */
export function describeDayOf(iso: string, today: string): string {
  const day = describeDay(iso, today);
  return day.startsWith('el ') ? `del ${day.slice(3)}` : `de ${day}`;
}
