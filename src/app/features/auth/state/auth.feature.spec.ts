import { describe, expect, it } from 'vitest';
import { AuthResponse } from '../../../core/models/auth.model';
import { User } from '../../../core/models/user.model';
import { AuthActions, AuthApiActions } from './auth.actions';
import { authFeature } from './auth.feature';
import { initialAuthState } from './auth.state';

describe('Auth Feature Reducer', () => {
  const mockUser: User = {
    id: 'user-123',
    email: 'test@example.com',
    username: 'testuser',
    firstName: 'Juan',
    middleName: 'Carlos',
    paternalSurname: 'Pérez',
    maternalSurname: 'Gómez',
    systemRole: 'USER',
    totalXp: 1500,
    currentLevel: 4,
    currentStreak: 5,
  };

  const mockAuthResponse: AuthResponse = {
    accessToken: 'mock-jwt-token-xyz',
    user: mockUser,
  };

  it('Given initial state, When login is dispatched, Then isLoading should be true and error null', () => {
    const action = AuthActions.login({
      payload: { email: 'test@example.com', password: 'password123' },
    });
    const state = authFeature.reducer(initialAuthState, action);

    expect(state.isLoading).toBe(true);
    expect(state.error).toBeNull();
  });

  it('Given initial state, When loginSuccess is dispatched, Then it sets user, token, isAuthenticated true, isLoading false', () => {
    const action = AuthApiActions.loginSuccess({ response: mockAuthResponse });
    const state = authFeature.reducer(initialAuthState, action);

    expect(state.isAuthenticated).toBe(true);
    expect(state.token).toBe('mock-jwt-token-xyz');
    expect(state.user).toEqual(mockUser);
    expect(state.isLoading).toBe(false);
    expect(state.error).toBeNull();
  });

  it('Given loading state, When loginFailure is dispatched, Then it sets isAuthenticated false, error message, isLoading false', () => {
    const loadingState = { ...initialAuthState, isLoading: true };
    const action = AuthApiActions.loginFailure({ error: 'Credenciales inválidas' });
    const state = authFeature.reducer(loadingState, action);

    expect(state.isAuthenticated).toBe(false);
    expect(state.user).toBeNull();
    expect(state.token).toBeNull();
    expect(state.error).toBe('Credenciales inválidas');
    expect(state.isLoading).toBe(false);
  });

  it('Given authenticated state, When logout is dispatched, Then it resets to initialAuthState', () => {
    const authenticatedState = {
      user: mockUser,
      token: 'mock-jwt-token-xyz',
      isAuthenticated: true,
      isLoading: false,
      error: null,
    };
    const action = AuthActions.logout();
    const state = authFeature.reducer(authenticatedState, action);

    expect(state).toEqual(initialAuthState);
  });

  it('Given loading state, When registerSuccess is dispatched, Then isLoading becomes false', () => {
    const loadingState = { ...initialAuthState, isLoading: true };
    const action = AuthApiActions.registerSuccess({ user: mockUser });
    const state = authFeature.reducer(loadingState, action);

    expect(state.isLoading).toBe(false);
    expect(state.error).toBeNull();
  });

  it('Given loading state, When registerFailure is dispatched, Then isLoading is false and error is populated', () => {
    const loadingState = { ...initialAuthState, isLoading: true };
    const action = AuthApiActions.registerFailure({ error: 'El email ya está registrado' });
    const state = authFeature.reducer(loadingState, action);

    expect(state.isLoading).toBe(false);
    expect(state.error).toBe('El email ya está registrado');
  });

  it('Given authenticated state, When updateUserStats is dispatched, Then user XP, streak and level update immediately', () => {
    const authenticatedState = {
      user: mockUser,
      token: 'mock-jwt-token-xyz',
      isAuthenticated: true,
      isLoading: false,
      error: null,
    };
    const action = AuthApiActions.updateUserStats({
      totalXp: 1620,
      currentStreak: 6,
      currentLevel: 5,
    });
    const state = authFeature.reducer(authenticatedState, action);

    expect(state.user).toEqual({
      ...mockUser,
      totalXp: 1620,
      currentStreak: 6,
      currentLevel: 5,
    });
  });

  it('Given unauthenticated state, When updateUserStats is dispatched, Then user remains null', () => {
    const action = AuthApiActions.updateUserStats({
      totalXp: 100,
      currentStreak: 1,
      currentLevel: 2,
    });
    const state = authFeature.reducer(initialAuthState, action);

    expect(state.user).toBeNull();
  });
});

