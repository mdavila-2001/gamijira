import { describe, expect, it } from 'vitest';
import { User } from '../../models/user.model';
import { selectXpView } from './gamification.selectors';

describe('selectXpView', () => {
  const user = (totalXp: number, currentLevel: number): User => ({
    id: 'u1',
    email: 'a@t.l',
    username: 'a',
    firstName: 'A',
    middleName: null,
    paternalSurname: 'T',
    maternalSurname: null,
    systemRole: 'USER',
    totalXp,
    currentLevel,
    currentStreak: 0,
  });
  const state = (u: User | null, levelFactor?: number) => ({
    auth: { user: u, token: 't', isAuthenticated: !!u, isLoading: false, error: null },
    gamification: {
      settings:
        levelFactor === undefined
          ? null
          : { streakBonusPerDay: 0.05, maxStreakDays: 10, levelFactor, coinRate: 0.5, dailyCoinCap: 200, minTaskAgeMinutes: 10, bossReward: 60 },
    },
  });

  it('con el factor por defecto (0,1): 1518 XP son nivel 4 y 88 % hacia 1600 XP', () => {
    expect(selectXpView(state(user(1518, 4)))).toEqual({
      level: 4,
      progress: { currentFloorXp: 900, nextLevelXp: 1600, percentage: 88 },
    });
  });

  it('usa el factor de las reglas: con 0,15 los 1000 XP son nivel 5 y 72 % hacia 1112 XP', () => {
    expect(selectXpView(state(user(1000, 4), 0.15))).toEqual({
      level: 5,
      progress: { currentFloorXp: 712, nextLevelXp: 1112, percentage: 72 },
    });
  });

  it('no depende del nivel guardado en la sesión, que queda viejo al cambiar el factor', () => {
    const stale = selectXpView(state(user(1000, 4), 0.15));
    const fresh = selectXpView(state(user(1000, 5), 0.15));

    expect(stale).toEqual(fresh);
  });

  it('sin usuario devuelve null', () => {
    expect(selectXpView(state(null))).toBeNull();
  });

  it('es memoizado: el mismo estado devuelve el mismo objeto', () => {
    const s = state(user(1518, 4));

    expect(selectXpView(s)).toBe(selectXpView(s));
  });
});
