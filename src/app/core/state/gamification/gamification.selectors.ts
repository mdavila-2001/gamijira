import { createSelector } from '@ngrx/store';
import { selectUser } from '../../../features/auth/state/auth.feature';
import {
  DEFAULT_LEVEL_FACTOR,
  levelForXp,
  levelProgressPercentage,
} from '../../utils/gamification.utils';
import { selectLevelFactor } from './gamification.feature';

export interface XpProgress {
  currentFloorXp: number;
  nextLevelXp: number;
  percentage: number;
}

export interface XpView {
  level: number;
  progress: XpProgress;
}

/**
 * Nivel y avance hacia el siguiente, derivados del XP del usuario y de las reglas vigentes.
 * El nivel se calcula aquí y no se toma del guardado en la sesión, que queda viejo si un
 * administrador cambia el factor mientras el usuario tiene la sesión abierta.
 */
export const selectXpView = createSelector(
  selectUser,
  selectLevelFactor,
  (user, levelFactor): XpView | null => {
    if (!user) {
      return null;
    }
    const factor = levelFactor > 0 ? levelFactor : DEFAULT_LEVEL_FACTOR;
    const level = levelForXp(user.totalXp, factor);
    return { level, progress: levelProgressPercentage(user.totalXp, level, factor) };
  }
);
