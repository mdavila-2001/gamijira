import { describe, expect, it } from 'vitest';
import { AdminApiActions } from '../../../features/admin/state/admin.actions';
import { AuthActions } from '../../../features/auth/state/auth.actions';
import { GamificationSettings } from '../../models/admin.model';
import { GamificationApiActions } from './gamification.actions';
import {
  gamificationFeature,
  initialGamificationState,
  selectGamificationSettings,
  selectLevelFactor,
} from './gamification.feature';

describe('gamificationFeature', () => {
  const rules: GamificationSettings = { streakBonusPerDay: 0.1, maxStreakDays: 7, levelFactor: 0.15, coinRate: 0.5, dailyCoinCap: 200, minTaskAgeMinutes: 10, bossReward: 60 };
  const reduce = gamificationFeature.reducer;
  const root = (settings: GamificationSettings | null) => ({ gamification: { settings } });

  it('arranca sin reglas cargadas', () => {
    expect(reduce(undefined, { type: '@@init' })).toEqual(initialGamificationState);
  });

  it('guarda las reglas cuando se cargan', () => {
    const state = reduce(initialGamificationState, GamificationApiActions.loadSettingsSuccess({ settings: rules }));

    expect(state.settings).toEqual(rules);
  });

  it('un fallo de carga conserva lo que hubiera (no borra las reglas ya conocidas)', () => {
    const loaded = reduce(initialGamificationState, GamificationApiActions.loadSettingsSuccess({ settings: rules }));

    const state = reduce(loaded, GamificationApiActions.loadSettingsFailure({ error: 'x' }));

    expect(state.settings).toEqual(rules);
  });

  it('si un administrador consulta o guarda las reglas, la barra las usa al instante', () => {
    const afterLoad = reduce(initialGamificationState, AdminApiActions.loadSettingsSuccess({ settings: rules }));
    const edited = { ...rules, levelFactor: 0.2 };

    const afterSave = reduce(afterLoad, AdminApiActions.saveSettingsSuccess({ settings: edited }));

    expect(afterLoad.settings).toEqual(rules);
    expect(afterSave.settings?.levelFactor).toBe(0.2);
  });

  it('al cerrar sesión se descartan las reglas', () => {
    const loaded = reduce(initialGamificationState, GamificationApiActions.loadSettingsSuccess({ settings: rules }));

    expect(reduce(loaded, AuthActions.logout())).toEqual(initialGamificationState);
  });

  describe('selectLevelFactor', () => {
    it('devuelve el factor de las reglas', () => {
      expect(selectLevelFactor(root(rules))).toBe(0.15);
      expect(selectGamificationSettings(root(rules))).toEqual(rules);
    });

    it('usa el valor por defecto (0,1) mientras las reglas no se hayan cargado', () => {
      expect(selectLevelFactor(root(null))).toBe(0.1);
    });
  });
});
