import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { Observable, of, throwError } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { AuthResponse } from '../../models/auth.model';
import { GamificationSettings } from '../../models/admin.model';
import { GamificationService } from '../../services/gamification.service';
import { AuthApiActions } from '../../../features/auth/state/auth.actions';
import { GamificationApiActions } from './gamification.actions';
import { GamificationEffects } from './gamification.effects';

describe('GamificationEffects', () => {
  const rules: GamificationSettings = { streakBonusPerDay: 0.05, maxStreakDays: 10, levelFactor: 0.2, coinRate: 0.5, dailyCoinCap: 200, minTaskAgeMinutes: 10, bossReward: 60 };
  const response = { accessToken: 't', user: { id: 'u1' } } as unknown as AuthResponse;

  function setup(actions: Observable<Action>, getSettings: () => Observable<GamificationSettings>) {
    const service = { getSettings: vi.fn(getSettings) };
    TestBed.configureTestingModule({
      providers: [
        GamificationEffects,
        provideMockActions(() => actions),
        { provide: GamificationService, useValue: service },
      ],
    });
    return { effects: TestBed.inject(GamificationEffects), service };
  }

  const collect = (effects: GamificationEffects): Action[] => {
    const out: Action[] = [];
    effects.loadSettings$.subscribe((a) => out.push(a));
    return out;
  };

  it('carga las reglas al iniciar sesión', () => {
    const { effects, service } = setup(of(AuthApiActions.loginSuccess({ response })), () => of(rules));

    expect(collect(effects)).toEqual([GamificationApiActions.loadSettingsSuccess({ settings: rules })]);
    expect(service.getSettings).toHaveBeenCalledTimes(1);
  });

  it('también las carga al restaurar una sesión guardada (recarga con F5)', () => {
    const { effects } = setup(of(AuthApiActions.sessionRestored({ response })), () => of(rules));

    expect(collect(effects)).toEqual([GamificationApiActions.loadSettingsSuccess({ settings: rules })]);
  });

  it('si el servidor falla emite un fallo con mensaje y no rompe el flujo', () => {
    const error = new HttpErrorResponse({ status: 500, error: { message: 'Internal server error' } });
    const { effects } = setup(of(AuthApiActions.sessionRestored({ response })), () => throwError(() => error));

    const out = collect(effects);

    expect(out).toHaveLength(1);
    expect(out[0].type).toBe(GamificationApiActions.loadSettingsFailure.type);
  });
});
