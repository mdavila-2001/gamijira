import { describe, expect, it } from 'vitest';
import { AdminActivity, AdminUser } from '../../../core/models/admin.model';
import { AdminApiActions, AdminPageActions } from './admin.actions';
import { adminFeature } from './admin.feature';
import { initialAdminState } from './admin.state';

const reducer = adminFeature.reducer;

const user = (overrides: Partial<AdminUser> = {}): AdminUser => ({
  id: 'u1',
  email: 'u1@test.local',
  username: 'u1',
  firstName: 'Una',
  paternalSurname: 'Prueba',
  systemRole: 'USER',
  totalXp: 10,
  currentLevel: 1,
  currentStreak: 0,
  isActive: true,
  ...overrides,
});

const activity = (overrides: Partial<AdminActivity> = {}): AdminActivity => ({
  activityId: 'a1',
  title: 'Diaria',
  activityType: 'RECURRING',
  xpReward: 50,
  projectId: 'p1',
  projectName: 'Proyecto',
  ...overrides,
});

describe('admin reducer', () => {
  it('enter starts loading and clears feedback', () => {
    const state = reducer(
      { ...initialAdminState, error: 'x', message: 'y' },
      AdminPageActions.enter()
    );
    expect(state).toMatchObject({ isLoading: true, error: null, message: null });
  });

  it('stores the loaded users, activities and settings', () => {
    let state = reducer(initialAdminState, AdminApiActions.loadUsersSuccess({ users: [user()] }));
    state = reducer(state, AdminApiActions.loadActivitiesSuccess({ activities: [activity()] }));
    state = reducer(
      state,
      AdminApiActions.loadSettingsSuccess({
        settings: { streakBonusPerDay: 0.05, maxStreakDays: 10, levelFactor: 0.1, coinRate: 0.5, dailyCoinCap: 200, minTaskAgeMinutes: 10, bossReward: 60 },
      })
    );
    expect(state.users).toHaveLength(1);
    expect(state.activities).toHaveLength(1);
    expect(state.settings?.maxStreakDays).toBe(10);
    expect(state.isLoading).toBe(false);
  });

  it('adjusting XP marks saving and then replaces only the changed user', () => {
    const seeded = { ...initialAdminState, users: [user(), user({ id: 'u2', username: 'u2' })] };

    const saving = reducer(seeded, AdminPageActions.adjustXp({ userId: 'u1', delta: 50, reason: 'Bono' }));
    expect(saving.isSaving).toBe(true);

    const done = reducer(saving, AdminApiActions.adjustXpSuccess({ user: user({ totalXp: 60 }) }));
    expect(done.users.find((u) => u.id === 'u1')?.totalXp).toBe(60);
    expect(done.users.find((u) => u.id === 'u2')?.totalXp).toBe(10);
    expect(done).toMatchObject({ isSaving: false, message: 'XP del usuario actualizado.' });
  });

  it('role and activity XP updates replace the matching item', () => {
    const seeded = { ...initialAdminState, users: [user()], activities: [activity()] };

    const role = reducer(seeded, AdminApiActions.setRoleSuccess({ user: user({ systemRole: 'SUPER_ADMIN' }) }));
    expect(role.users[0].systemRole).toBe('SUPER_ADMIN');

    const xp = reducer(seeded, AdminApiActions.updateActivityXpSuccess({ activity: activity({ xpReward: 200 }) }));
    expect(xp.activities[0].xpReward).toBe(200);
  });

  it('saving settings stores them and reports success', () => {
    const settings = { streakBonusPerDay: 0.1, maxStreakDays: 5, levelFactor: 0.2, coinRate: 0.5, dailyCoinCap: 200, minTaskAgeMinutes: 10, bossReward: 60 };
    const state = reducer(initialAdminState, AdminApiActions.saveSettingsSuccess({ settings }));
    expect(state.settings).toEqual(settings);
    expect(state.message).toBe('Reglas de gamificación guardadas.');
  });

  it('a failure stops loading/saving and exposes the error; dismiss clears it', () => {
    const failed = reducer(
      { ...initialAdminState, isSaving: true, isLoading: true },
      AdminApiActions.requestFailure({ error: 'boom' })
    );
    expect(failed).toMatchObject({ isSaving: false, isLoading: false, error: 'boom' });

    const dismissed = reducer(failed, AdminPageActions.dismissFeedback());
    expect(dismissed.error).toBeNull();
  });
});
