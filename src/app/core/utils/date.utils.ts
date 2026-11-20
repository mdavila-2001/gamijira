export function toIsoDate(date: Date): string {
  return date.toISOString().substring(0, 10);
}

export function todayUtc(now: Date = new Date()): string {
  return toIsoDate(now);
}
