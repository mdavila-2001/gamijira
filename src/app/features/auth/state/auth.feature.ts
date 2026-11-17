import { createFeature, createReducer, on } from '@ngrx/store';
import { AuthActions, AuthApiActions } from './auth.actions';
import { initialAuthState } from './auth.state';

export const authFeature = createFeature({
  name: 'auth',
  reducer: createReducer(
    initialAuthState,
    on(AuthActions.login, AuthActions.register, (state) => ({
      ...state,
      isLoading: true,
      error: null,
    })),
    on(AuthApiActions.loginSuccess, AuthApiActions.sessionRestored, (state, { response }) => ({
      ...state,
      user: response.user,
      token: response.accessToken,
      isAuthenticated: true,
      isLoading: false,
      error: null,
    })),
    on(AuthApiActions.loginFailure, (state, { error }) => ({
      ...state,
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      error,
    })),
    on(AuthApiActions.registerSuccess, (state) => ({
      ...state,
      isLoading: false,
      error: null,
    })),
    on(AuthApiActions.registerFailure, (state, { error }) => ({
      ...state,
      isLoading: false,
      error,
    })),
    on(AuthApiActions.updateUserStats, (state, { totalXp, currentStreak, currentLevel }) => ({
      ...state,
      user: state.user
        ? { ...state.user, totalXp, currentStreak, currentLevel }
        : null,
    })),
    on(AuthActions.logout, () => ({
      ...initialAuthState,
    }))
  ),
});

export const {
  name: authFeatureKey,
  reducer: authReducer,
  selectAuthState,
  selectUser,
  selectToken,
  selectIsAuthenticated,
  selectIsLoading,
  selectError,
} = authFeature;

