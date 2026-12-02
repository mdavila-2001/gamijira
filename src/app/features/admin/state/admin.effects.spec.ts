import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { firstValueFrom, Observable, of, throwError, toArray } from 'rxjs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AdminUser } from '../../../core/models/admin.model';
import { User } from '../../../core/models/user.model';
import { AuthApiActions } from '../../auth/state/auth.actions';
import { selectUser } from '../../auth/state/auth.feature';
import { AdminService } from '../services/admin.service';
import { AdminApiActions, AdminPageActions } from './admin.actions';
import { AdminEffects, describeAdminError } from './admin.effects';

const adminUser: AdminUser = {
  id: 'u1',
  email: 'u1@test.local',
  username: 'u1',
  firstName: 'Una',
  paternalSurname: 'Prueba',
  systemRole: 'USER',
  totalXp: 150,
  currentLevel: 2,
  currentStreak: 3,
  isActive: true,
};

function setup(actions: Observable<Action>, service: Partial<AdminService>, me: Partial<User> | null) {
  TestBed.configureTestingModule({
    providers: [
      AdminEffects,
      provideMockActions(() => actions),
      provideMockStore({ selectors: [{ selector: selectUser, value: me }] }),
      { provide: AdminService, useValue: service },
    ],
  });
  TestBed.inject(MockStore);
  return TestBed.inject(AdminEffects);
}

describe('AdminEffects', () => {
  // Los selectores fijados con provideMockStore son globales: sin esto se filtran a otros archivos de pruebas.
  afterEach(() => {
    selectUser.clearResult();
  });

  it('enter loads users, activities, settings and stats', async () => {
    const service = {
      getUsers: vi.fn().mockReturnValue(of([adminUser])),
      getActivities: vi.fn().mockReturnValue(of([])),
      getSettings: vi.fn().mockReturnValue(of({ streakBonusPerDay: 0.05, maxStreakDays: 10, levelFactor: 0.1, coinRate: 0.5, dailyCoinCap: 200, minTaskAgeMinutes: 10, bossReward: 60 })),
      getStats: vi.fn().mockReturnValue(
        of({
          totalUsers: 1,
          activeUsers: 1,
          superAdmins: 0,
          totalProjects: 1,
          activeProjects: 1,
          totalActivities: 0,
          onceActivities: 0,
          recurringActivities: 0,
          totalCompletions: 0,
          completionsLast7Days: 0,
          totalXpAwarded: 150,
          averageLevel: 2,
          maxStreak: 3,
          topUsers: [],
          topProjects: [],
        })
      ),
    };
    const effects = setup(of(AdminPageActions.enter()), service, null);

    const result = await firstValueFrom(effects.enter$.pipe(toArray()));

    expect(result.map((a) => a.type)).toEqual([
      AdminApiActions.loadUsersSuccess.type,
      AdminApiActions.loadActivitiesSuccess.type,
      AdminApiActions.loadSettingsSuccess.type,
      AdminApiActions.loadStatsSuccess.type,
    ]);
  });

  it('enter reports a failure per request without breaking the others', async () => {
    const service = {
      getUsers: vi.fn().mockReturnValue(throwError(() => ({ error: { message: 'Forbidden' } }))),
      getActivities: vi.fn().mockReturnValue(of([])),
      getSettings: vi.fn().mockReturnValue(of({ streakBonusPerDay: 0.05, maxStreakDays: 10, levelFactor: 0.1, coinRate: 0.5, dailyCoinCap: 200, minTaskAgeMinutes: 10, bossReward: 60 })),
      getStats: vi.fn().mockReturnValue(of({} as never)),
    };
    const effects = setup(of(AdminPageActions.enter()), service, null);

    const result = await firstValueFrom(effects.enter$.pipe(toArray()));

    expect(result).toContainEqual(
      AdminApiActions.requestFailure({ error: 'No tienes permisos para realizar esta acción.' })
    );
    expect(result.map((a) => a.type)).toContain(AdminApiActions.loadSettingsSuccess.type);
  });

  it('adjustXp sends delta and reason', async () => {
    const service = { adjustXp: vi.fn().mockReturnValue(of(adminUser)) };
    const effects = setup(
      of(AdminPageActions.adjustXp({ userId: 'u1', delta: 100, reason: 'Bono' })),
      service,
      null
    );

    const result = await firstValueFrom(effects.adjustXp$);

    expect(service.adjustXp).toHaveBeenCalledWith('u1', 100, 'Bono');
    expect(result).toEqual(AdminApiActions.adjustXpSuccess({ user: adminUser }));
  });

  it('turns API errors into a failure action (joining validation messages)', async () => {
    const service = {
      saveSettings: vi
        .fn()
        .mockReturnValue(throwError(() => ({ error: { message: ['levelFactor must not be greater than 1', 'x'] } }))),
    };
    const settings = { streakBonusPerDay: 0.05, maxStreakDays: 10, levelFactor: 5, coinRate: 0.5, dailyCoinCap: 200, minTaskAgeMinutes: 10, bossReward: 60 };
    const effects = setup(of(AdminPageActions.saveSettings({ settings })), service, null);

    const result = await firstValueFrom(effects.saveSettings$);

    expect(result).toEqual(
      AdminApiActions.requestFailure({ error: 'levelFactor must not be greater than 1 · x' })
    );
  });

  it('describeAdminError falls back to a generic message', () => {
    expect(describeAdminError({}, 'Fallo genérico')).toBe('Fallo genérico');
    expect(describeAdminError({ message: 'net' }, 'Fallo genérico')).toBe('net');
  });

  it('syncs the navbar stats when the admin adjusts their own XP', async () => {
    const effects = setup(
      of(AdminApiActions.adjustXpSuccess({ user: adminUser })),
      {},
      { id: 'u1' }
    );

    const result = await firstValueFrom(effects.syncOwnStats$);

    expect(result).toEqual(
      AuthApiActions.updateUserStats({ totalXp: 150, currentStreak: 3, currentLevel: 2 })
    );
  });

  it('does not touch the navbar stats when adjusting someone else', async () => {
    const effects = setup(
      of(AdminApiActions.adjustXpSuccess({ user: adminUser })),
      {},
      { id: 'another-user' }
    );

    const result = await firstValueFrom(effects.syncOwnStats$.pipe(toArray()));

    expect(result).toEqual([]);
  });
});
