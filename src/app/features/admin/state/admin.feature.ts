import { createFeature, createReducer, on } from '@ngrx/store';
import { AdminApiActions, AdminPageActions } from './admin.actions';
import { initialAdminState } from './admin.state';

const saved = (message: string) => ({ isSaving: false, error: null, message });

export const adminFeature = createFeature({
  name: 'admin',
  reducer: createReducer(
    initialAdminState,
    on(AdminPageActions.enter, (state) => ({
      ...state,
      isLoading: true,
      error: null,
      message: null,
    })),
    on(AdminApiActions.loadUsersSuccess, (state, { users }) => ({
      ...state,
      users,
      isLoading: false,
    })),
    on(AdminApiActions.loadActivitiesSuccess, (state, { activities }) => ({
      ...state,
      activities,
      isLoading: false,
    })),
    on(AdminApiActions.loadSettingsSuccess, (state, { settings }) => ({
      ...state,
      settings,
      isLoading: false,
    })),
    on(AdminApiActions.loadStatsSuccess, (state, { stats }) => ({
      ...state,
      stats,
      isLoading: false,
    })),
    on(
      AdminPageActions.adjustXp,
      AdminPageActions.setRole,
      AdminPageActions.updateActivityXp,
      AdminPageActions.saveSettings,
      (state) => ({ ...state, isSaving: true, error: null, message: null })
    ),
    on(AdminApiActions.adjustXpSuccess, (state, { user }) => ({
      ...state,
      ...saved('XP del usuario actualizado.'),
      users: state.users.map((u) => (u.id === user.id ? user : u)),
    })),
    on(AdminApiActions.setRoleSuccess, (state, { user }) => ({
      ...state,
      ...saved('Rol del usuario actualizado.'),
      users: state.users.map((u) => (u.id === user.id ? user : u)),
    })),
    on(AdminApiActions.updateActivityXpSuccess, (state, { activity }) => ({
      ...state,
      ...saved('XP de la actividad actualizado.'),
      activities: state.activities.map((a) =>
        a.activityId === activity.activityId ? activity : a
      ),
    })),
    on(AdminApiActions.saveSettingsSuccess, (state, { settings }) => ({
      ...state,
      ...saved('Reglas de gamificación guardadas.'),
      settings,
    })),
    on(AdminApiActions.requestFailure, (state, { error }) => ({
      ...state,
      isLoading: false,
      isSaving: false,
      error,
    })),
    on(AdminPageActions.dismissFeedback, (state) => ({
      ...state,
      error: null,
      message: null,
    }))
  ),
});

export const {
  selectUsers,
  selectActivities,
  selectSettings,
  selectStats,
  selectIsLoading: selectAdminIsLoading,
  selectIsSaving: selectAdminIsSaving,
  selectError: selectAdminError,
  selectMessage: selectAdminMessage,
} = adminFeature;
