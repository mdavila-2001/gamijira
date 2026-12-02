/** mm:ss con ceros a la izquierda (60 min → 60:00). */
export const formatClock = (totalSeconds: number): string => {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
};

/** Mismo margen que el servidor (30 s): solo para habilitar el botón, el servidor sigue siendo quien decide. */
export const FOCUS_TOLERANCE_SECONDS = 30;

export const remainingSeconds = (startedAt: string, plannedMinutes: number, now: number): number =>
  Math.max(0, Math.ceil((Date.parse(startedAt) + plannedMinutes * 60_000 - now) / 1000));

/** Avance 0..1 del bloque, listo para `transform: scaleX`. */
export const focusProgress = (startedAt: string, plannedMinutes: number, now: number): number =>
  Math.min(1, Math.max(0, (now - Date.parse(startedAt)) / (plannedMinutes * 60_000)));
