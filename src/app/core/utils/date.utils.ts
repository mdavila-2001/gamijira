/** Convierte una fecha a texto YYYY-MM-DD usando UTC. */
export function toIsoDate(date: Date): string {
  return date.toISOString().substring(0, 10);
}

/** Fecha de hoy en UTC (YYYY-MM-DD). Es la misma referencia que usa el backend. */
export function todayUtc(now: Date = new Date()): string {
  return toIsoDate(now);
}
