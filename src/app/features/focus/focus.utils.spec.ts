import { describe, expect, it } from 'vitest';
import { focusProgress, formatClock, remainingSeconds } from './focus.utils';

describe('formatClock', () => {
  it('mm:ss con ceros, nunca negativo', () => {
    expect(formatClock(0)).toBe('00:00');
    expect(formatClock(65)).toBe('01:05');
    expect(formatClock(25 * 60)).toBe('25:00');
    expect(formatClock(90 * 60)).toBe('90:00');
    expect(formatClock(-5)).toBe('00:00');
    expect(formatClock(59.9)).toBe('00:59');
  });
});

describe('remainingSeconds y focusProgress', () => {
  const startedAt = '2026-12-02T10:00:00.000Z';
  const at = (s: number) => Date.parse(startedAt) + s * 1000;
  it('cuenta atrás hacia 0 y no pasa de ahí', () => {
    expect(remainingSeconds(startedAt, 25, at(0))).toBe(1500);
    expect(remainingSeconds(startedAt, 25, at(600))).toBe(900);
    expect(remainingSeconds(startedAt, 25, at(1500))).toBe(0);
    expect(remainingSeconds(startedAt, 25, at(9999))).toBe(0);
  });
  it('el avance va de 0 a 1 y se queda en los extremos', () => {
    expect(focusProgress(startedAt, 25, at(-10))).toBe(0);
    expect(focusProgress(startedAt, 25, at(750))).toBe(0.5);
    expect(focusProgress(startedAt, 25, at(99999))).toBe(1);
  });
});
