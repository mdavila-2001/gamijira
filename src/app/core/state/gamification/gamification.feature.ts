import { createFeature, createReducer, createSelector, on } from '@ngrx/store';
import { AdminApiActions } from '../../../features/admin/state/admin.actions';
import { AuthActions } from '../../../features/auth/state/auth.actions';
import { GamificationSettings } from '../../models/admin.model';
import { DEFAULT_LEVEL_FACTOR } from '../../utils/gamification.utils';
import { GamificationApiActions } from './gamification.actions';

export interface GamificationState {
  /** Reglas vigentes; null mientras no se hayan cargado (se usan los valores por defecto). */
  settings: GamificationSettings | null;
}

export const initialGamificationState: GamificationState = { settings: null };

export const gamificationFeature = createFeature({
  name: 'gamification',
  reducer: createReducer(
    initialGamificationState,
    on(GamificationApiActions.loadSettingsSuccess, (_, { settings }) => ({ settings })),
    // Si un administrador edita o consulta las reglas, su barra de experiencia las usa al instante.
    on(
      AdminApiActions.loadSettingsSuccess,
      AdminApiActions.saveSettingsSuccess,
      (_, { settings }) => ({ settings })
    ),
    on(AuthActions.logout, () => initialGamificationState)
  ),
  extraSelectors: ({ selectSettings }) => ({
    /** Factor de la curva de niveles: el de las reglas, o el valor por defecto si aún no se cargaron. */
    selectLevelFactor: createSelector(
      selectSettings,
      (settings) => settings?.levelFactor ?? DEFAULT_LEVEL_FACTOR
    ),
  }),
});

export const { selectSettings: selectGamificationSettings, selectLevelFactor } = gamificationFeature;
