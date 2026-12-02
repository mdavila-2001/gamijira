import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { Observable, of, Subject, throwError } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { FocusSession } from '../../../core/models/companion.model';
import { CompanionService } from '../../../core/services/companion.service';
import { AuthActions } from '../../auth/state/auth.actions';
import { EconomyApiActions } from '../../economy/state/economy.actions';
import { FocusApiActions, FocusPageActions } from './focus.actions';
import { FocusEffects } from './focus.effects';
import { focusFeature, initialFocusState, selectFocusCanComplete, selectFocusClock, selectFocusProgress } from './focus.feature';

const T0 = Date.parse('2026-12-02T10:00:00.000Z');
const session = (over: Partial<FocusSession> = {}): FocusSession => ({ id: 'f1', plannedMinutes: 25, status: 'ACTIVE', startedAt: new Date(T0).toISOString(), endedAt: null, rewardCoins: 0, ...over });
const stateAt = (seconds: number, s: FocusSession | null = session()) => ({ focus: { ...initialFocusState, session: s, now: T0 + seconds * 1000 } });

describe('focusFeature', () => {
  const reduce = focusFeature.reducer;
  it('arranca vacío; empezar bloquea y al iniciar guarda la sesión', () => {
    expect(reduce(undefined, { type: '@@init' })).toEqual(initialFocusState);
    let s = reduce(initialFocusState, FocusPageActions.start({ minutes: 25 }));
    expect(s.busy).toBe(true);
    s = reduce(s, FocusApiActions.started({ session: session() }));
    expect(s).toMatchObject({ busy: false, session: { id: 'f1' }, completion: null });
  });
  it('el reloj del slice se mueve solo con tick', () => {
    expect(reduce(initialFocusState, FocusPageActions.tick({ now: 123 })).now).toBe(123);
  });
  it('completar guarda el resultado y la sesión cerrada', () => {
    const done = session({ status: 'COMPLETED', rewardCoins: 10 });
    const s = reduce(reduce(initialFocusState, FocusPageActions.complete()), FocusApiActions.completed({ completion: { session: done, coinsEarned: 10, coinBalance: 10 } }));
    expect(s).toMatchObject({ busy: false, session: { status: 'COMPLETED' }, completion: { coinsEarned: 10 } });
  });
  it('abandonar pide confirmar en línea, se puede cancelar y al terminar guarda la sesión', () => {
    let s = reduce({ ...initialFocusState, session: session() }, FocusPageActions.askAbandon());
    expect(s.confirmingAbandon).toBe(true);
    expect(reduce(s, FocusPageActions.cancelAbandon()).confirmingAbandon).toBe(false);
    s = reduce(reduce(s, FocusPageActions.confirmAbandon()), FocusApiActions.abandoned({ session: session({ status: 'ABANDONED' }) }));
    expect(s).toMatchObject({ busy: false, confirmingAbandon: false, session: { status: 'ABANDONED' } });
  });
  it('un fallo libera el bloqueo y guarda el mensaje; logout limpia', () => {
    const s = reduce(reduce(initialFocusState, FocusPageActions.complete()), FocusApiActions.failure({ error: 'Aún no termina el tiempo del enfoque.' }));
    expect(s).toMatchObject({ busy: false, error: 'Aún no termina el tiempo del enfoque.' });
    expect(reduce(s, AuthActions.logout())).toEqual(initialFocusState);
  });
  it('selectores: reloj, avance y habilitar "Completar" solo cerca del final (±30 s)', () => {
    expect(selectFocusClock(stateAt(0))).toBe('25:00');
    expect(selectFocusClock(stateAt(600))).toBe('15:00');
    expect(selectFocusProgress(stateAt(750))).toBe(0.5);
    expect(selectFocusCanComplete(stateAt(600))).toBe(false);
    expect(selectFocusCanComplete(stateAt(1500 - 31))).toBe(false);
    expect(selectFocusCanComplete(stateAt(1500 - 30))).toBe(true);
    expect(selectFocusCanComplete(stateAt(1500, session({ status: 'COMPLETED' })))).toBe(false);
    expect(selectFocusCanComplete(stateAt(0, null))).toBe(false);
  });
});

describe('FocusEffects', () => {
  function setup(actions: Observable<Action>, service: Partial<Record<keyof CompanionService, unknown>>, current: FocusSession | null = session()) {
    const navigate = vi.fn(() => Promise.resolve(true));
    TestBed.configureTestingModule({
      providers: [
        FocusEffects,
        provideMockActions(() => actions),
        provideMockStore({ initialState: { focus: { ...initialFocusState, session: current } } }),
        { provide: CompanionService, useValue: service },
        { provide: Router, useValue: { navigate } },
      ],
    });
    return { effects: TestBed.inject(FocusEffects), navigate };
  }
  const collect = (s: Observable<Action>): Action[] => { const out: Action[] = []; s.subscribe((a) => out.push(a)); return out; };

  it('empezar llama al servicio y navega a la pantalla de enfoque', () => {
    const { effects, navigate } = setup(of(FocusPageActions.start({ minutes: 25 })), { startFocus: vi.fn(() => of(session())) });
    expect(collect(effects.start$)).toEqual([FocusApiActions.started({ session: session() })]);
    TestBed.resetTestingModule();
    const nav = setup(of(FocusApiActions.started({ session: session() })), {});
    nav.effects.openAfterStart$.subscribe();
    expect(nav.navigate).toHaveBeenCalledWith(['/focus', 'f1']);
    expect(navigate).not.toHaveBeenCalled();
  });
  it('un 409 al empezar muestra el mensaje del servidor', () => {
    const error = { error: { message: 'Ya tienes un enfoque en curso. Termínalo o abandónalo antes de empezar otro.' }, status: 409 };
    const { effects } = setup(of(FocusPageActions.start({ minutes: 25 })), { startFocus: () => throwError(() => error) });
    expect((collect(effects.start$)[0] as ReturnType<typeof FocusApiActions.failure>).error).toContain('enfoque en curso');
  });
  it('entrar carga la sesión; el reloj corre hasta salir', () => {
    const { effects } = setup(of(FocusPageActions.enter({ id: 'f1' })), { getFocus: vi.fn(() => of(session())) });
    expect(collect(effects.load$)).toEqual([FocusApiActions.loaded({ session: session() })]);

    vi.useFakeTimers();
    TestBed.resetTestingModule();
    const actions = new Subject<Action>();
    const ticking = setup(actions, {});
    const out: Action[] = [];
    ticking.effects.tick$.subscribe((a) => out.push(a));
    actions.next(FocusPageActions.enter({ id: 'f1' }));
    vi.advanceTimersByTime(2100);
    expect(out.map((a) => a.type)).toEqual([FocusPageActions.tick.type, FocusPageActions.tick.type, FocusPageActions.tick.type]);
    actions.next(FocusPageActions.leave());
    vi.advanceTimersByTime(3000);
    expect(out).toHaveLength(3);
    vi.useRealTimers();
  });
  it('completar y abandonar usan la sesión del estado; completar informa el saldo a economy', () => {
    const completion = { session: session({ status: 'COMPLETED' }), coinsEarned: 10, coinBalance: 80 };
    const c = setup(of(FocusPageActions.complete()), { completeFocus: vi.fn(() => of(completion)) });
    expect(collect(c.effects.complete$)).toEqual([FocusApiActions.completed({ completion })]);
    TestBed.resetTestingModule();
    const sync = setup(of(FocusApiActions.completed({ completion })), {});
    expect(collect(sync.effects.syncBalance$)).toEqual([EconomyApiActions.balanceChanged({ coinBalance: 80 })]);
    TestBed.resetTestingModule();
    const a = setup(of(FocusPageActions.confirmAbandon()), { abandonFocus: vi.fn(() => of(session({ status: 'ABANDONED' }))) });
    expect(collect(a.effects.abandon$)).toEqual([FocusApiActions.abandoned({ session: session({ status: 'ABANDONED' }) })]);
  });
  it('sin sesión en el estado, completar falla con mensaje en vez de llamar al servidor', () => {
    const { effects } = setup(of(FocusPageActions.complete()), { completeFocus: vi.fn() }, null);
    expect(collect(effects.complete$)[0].type).toBe(FocusApiActions.failure.type);
  });
});
