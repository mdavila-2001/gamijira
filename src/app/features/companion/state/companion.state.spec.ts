import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { Observable, of, throwError } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { CompanionSummary } from '../../../core/models/companion.model';
import { CompanionService } from '../../../core/services/companion.service';
import { ActivitiesApiActions } from '../../activities/state/activities.actions';
import { AuthActions } from '../../auth/state/auth.actions';
import { FocusApiActions } from '../../focus/state/focus.actions';
import { CompanionApiActions, CompanionPageActions } from './companion.actions';
import { CompanionEffects } from './companion.effects';
import { companionFeature, initialCompanionState, selectCompanionMessage, selectCompanionMood } from './companion.feature';

const summary = (over: Partial<CompanionSummary> = {}): CompanionSummary => ({ mood: 'HAPPY', completedToday: 2, pendingToday: 1, stagnantCount: 0, activeFocusId: null, ...over });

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
