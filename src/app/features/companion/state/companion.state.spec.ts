import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { Observable, of, throwError } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { CompanionSummary, DailyWrapUp } from '../../../core/models/companion.model';
import { CompanionService } from '../../../core/services/companion.service';
import { ActivitiesApiActions } from '../../activities/state/activities.actions';
import { AuthActions } from '../../auth/state/auth.actions';
import { FocusApiActions } from '../../focus/state/focus.actions';
import { CompanionApiActions, CompanionPageActions } from './companion.actions';
import { CompanionEffects } from './companion.effects';
import { companionFeature, initialCompanionState, selectCompanionMessage, selectCompanionMood, selectDailyWrapUp } from './companion.feature';

const wrapUp = (over: Partial<DailyWrapUp> = {}): DailyWrapUp => ({ completedToday: 2, xpEarnedToday: 120, coinsEarnedToday: 40, streakProtected: true, restDayAvailableCount: 1, restDayActiveTomorrow: false, ...over });
const summary = (over: Partial<CompanionSummary> = {}): CompanionSummary => ({ mood: 'HAPPY', restDayActive: false, dailyWrapUp: wrapUp(), completedToday: 2, pendingToday: 1, stagnantCount: 0, activeFocusId: null, ...over });

describe('companionFeature', () => {
  const reduce = companionFeature.reducer;
  it('arranca vacío; guarda el resumen; un fallo conserva el último y guarda el error; logout limpia', () => {
    expect(reduce(undefined, { type: '@@init' })).toEqual(initialCompanionState);
    const s1 = reduce(initialCompanionState, CompanionApiActions.loadSuccess({ summary: summary() }));
    expect(s1.summary?.mood).toBe('HAPPY');
    const s2 = reduce(s1, CompanionApiActions.loadFailure({ error: 'x' }));
    expect(s2).toMatchObject({ error: 'x', summary: { mood: 'HAPPY' } });
    expect(reduce(s2, AuthActions.logout())).toEqual(initialCompanionState);
  });
  it('selectores: ánimo y mensaje derivados, con calma por defecto', () => {
    expect(selectCompanionMood({ companion: initialCompanionState })).toBe('CALM');
    const state = { companion: { summary: summary({ mood: 'TIRED', stagnantCount: 2 }), error: null } };
    expect(selectCompanionMood(state)).toBe('TIRED');
    expect(selectCompanionMessage(state)).toContain('2 tareas llevan');
  });
});

describe('CompanionEffects', () => {
  function setup(actions: Observable<Action>, get: () => Observable<unknown>) {
    TestBed.configureTestingModule({
      providers: [CompanionEffects, provideMockActions(() => actions), { provide: CompanionService, useValue: { getCompanion: vi.fn(get) } }],
    });
    return TestBed.inject(CompanionEffects);
  }
  const collect = (s: Observable<Action>): Action[] => { const out: Action[] = []; s.subscribe((a) => out.push(a)); return out; };

  it('carga a Kibo cuando algo cambia su ánimo', () => {
    const triggers: Action[] = [
      CompanionPageActions.load(),
      ActivitiesApiActions.createActivitySuccess({ activity: {} as never }),
      ActivitiesApiActions.completeActivitySuccess({ response: {} as never }),
      FocusApiActions.started({ session: {} as never }),
      FocusApiActions.completed({ completion: {} as never }),
      FocusApiActions.abandoned({ session: {} as never }),
    ];
    for (const t of triggers) {
      TestBed.resetTestingModule();
      expect(collect(setup(of(t), () => of(summary())).load$)).toEqual([CompanionApiActions.loadSuccess({ summary: summary() })]);
    }
  });
  it('un fallo emite el fallo con mensaje y no rompe el flujo', () => {
    const out = collect(setup(of(CompanionPageActions.load()), () => throwError(() => new Error('x'))).load$);
    expect(out[0].type).toBe(CompanionApiActions.loadFailure.type);
  });
});

describe('descanso de mañana (estado y efectos)', () => {
  const reduce = companionFeature.reducer;
  const loaded = reduce(initialCompanionState, CompanionApiActions.loadSuccess({ summary: summary() }));

  it('pide confirmar en línea, se puede cancelar y al programar actualiza el resumen sin recargar', () => {
    let s = reduce(loaded, CompanionPageActions.askRestDay());
    expect(s.confirmingRest).toBe(true);
    expect(reduce(s, CompanionPageActions.cancelRestDay()).confirmingRest).toBe(false);
    s = reduce(reduce(s, CompanionPageActions.confirmRestDay()), CompanionApiActions.restDayScheduled({ result: { restDayOn: '2026-12-03', restDayAvailableCount: 0 } }));
    expect(s).toMatchObject({ scheduling: false, confirmingRest: false, summary: { dailyWrapUp: { restDayActiveTomorrow: true, restDayAvailableCount: 0 } } });
  });
  it('un rechazo libera el bloqueo y guarda el mensaje; se puede descartar', () => {
    const s = reduce(reduce(loaded, CompanionPageActions.confirmRestDay()), CompanionApiActions.restDayFailure({ error: 'No tienes pases de descanso. Compra uno en la tienda.' }));
    expect(s).toMatchObject({ scheduling: false, error: 'No tienes pases de descanso. Compra uno en la tienda.' });
    expect(reduce(s, CompanionPageActions.dismissError()).error).toBeNull();
  });
  it('el selector del resumen del día entrega los números del servidor', () => {
    expect(selectDailyWrapUp({ companion: loaded })).toMatchObject({ xpEarnedToday: 120, coinsEarnedToday: 40 });
    expect(selectDailyWrapUp({ companion: initialCompanionState })).toBeNull();
  });
  function effects(actions: Observable<Action>, service: Record<string, unknown>) {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ providers: [CompanionEffects, provideMockActions(() => actions), { provide: CompanionService, useValue: service }] });
    return TestBed.inject(CompanionEffects);
  }
  const collect = (st: Observable<Action>): Action[] => { const out: Action[] = []; st.subscribe((a) => out.push(a)); return out; };
  it('confirmar llama al servicio; un 409 muestra el mensaje del servidor', () => {
    const result = { restDayOn: '2026-12-03', restDayAvailableCount: 0 };
    expect(collect(effects(of(CompanionPageActions.confirmRestDay()), { scheduleRestDay: vi.fn(() => of(result)) }).scheduleRestDay$)).toEqual([CompanionApiActions.restDayScheduled({ result })]);
    const error = { error: { message: 'Ya tienes un descanso programado para mañana.' }, status: 409 };
    const [a] = collect(effects(of(CompanionPageActions.confirmRestDay()), { scheduleRestDay: () => throwError(() => error) }).scheduleRestDay$) as ReturnType<typeof CompanionApiActions.restDayFailure>[];
    expect(a.error).toContain('descanso programado');
  });
  it('tras programar, Kibo se recarga', () => {
    const out = collect(effects(of(CompanionApiActions.restDayScheduled({ result: { restDayOn: 'x', restDayAvailableCount: 0 } })), { getCompanion: () => of(summary()) }).load$);
    expect(out).toEqual([CompanionApiActions.loadSuccess({ summary: summary() })]);
  });
});
