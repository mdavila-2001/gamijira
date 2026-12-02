import { describe, expect, it } from 'vitest';
import { CompanionSummary } from '../../core/models/companion.model';
import { companionMessage } from './companion.copy';

describe('companionMessage', () => {
  const s = (over: Partial<CompanionSummary>): CompanionSummary => ({ mood: 'CALM', restDayActive: false, dailyWrapUp: { completedToday: 0, xpEarnedToday: 0, coinsEarnedToday: 0, streakProtected: false, restDayAvailableCount: 0, restDayActiveTomorrow: false }, completedToday: 0, pendingToday: 0, stagnantCount: 0, activeFocusId: null, ...over });
  it('sin datos todavía', () => expect(companionMessage(null)).toContain('despertando'));
  it('en calma: invita con pendientes y descansa sin ellos', () => {
    expect(companionMessage(s({ pendingToday: 1 }))).toContain('1 tarea para hoy');
    expect(companionMessage(s({ pendingToday: 3 }))).toContain('3 tareas para hoy');
    expect(companionMessage(s({}))).toBe('Sin pendientes por ahora.');
  });
  it('contento: cuenta lo completado con plural correcto', () => {
    expect(companionMessage(s({ mood: 'HAPPY', completedToday: 1 }))).toContain('1 tarea completada');
    expect(companionMessage(s({ mood: 'HAPPY', completedToday: 4 }))).toContain('4 tareas completadas');
  });
  it('cansado: dice cuántas llevan más de 48 horas, sin tono de alarma', () => {
    expect(companionMessage(s({ mood: 'TIRED', stagnantCount: 1 }))).toBe('1 tarea lleva más de 48 horas sin moverse.');
    expect(companionMessage(s({ mood: 'TIRED', stagnantCount: 2 }))).toBe('2 tareas llevan más de 48 horas sin moverse.');
  });
  it('concentrado y descansando', () => {
    expect(companionMessage(s({ mood: 'FOCUSED' }))).toContain('En enfoque');
    expect(companionMessage(s({ mood: 'RESTING' }))).toContain('descansar');
  });
});
