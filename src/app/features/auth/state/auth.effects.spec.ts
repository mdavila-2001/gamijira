import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { Observable, of, throwError } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { AuthResponse } from '../../../core/models/auth.model';
import { User } from '../../../core/models/user.model';
import { AuthService } from '../../../core/services/auth.service';
import { AuthActions, AuthApiActions } from './auth.actions';
import { AuthEffects } from './auth.effects';

describe('AuthEffects', () => {
  let effects: AuthEffects;
  let actions$: Observable<Action>;
  let authServiceMock: {
    login: ReturnType<typeof vi.fn>;
    register: ReturnType<typeof vi.fn>;
    getStoredToken: ReturnType<typeof vi.fn>;
    getStoredUser: ReturnType<typeof vi.fn>;
    setStoredSession: ReturnType<typeof vi.fn>;
    clearStoredSession: ReturnType<typeof vi.fn>;
  };
  let routerMock: {
    navigate: ReturnType<typeof vi.fn>;
  };

  const mockUser: User = {
    id: 'user-123',
    email: 'test@example.com',
    username: 'testuser',
    firstName: 'Juan',
    middleName: null,
    paternalSurname: 'Pérez',
    maternalSurname: null,
    systemRole: 'USER',
    totalXp: 100,
    currentLevel: 1,
    currentStreak: 1,
  };

  const mockAuthResponse: AuthResponse = {
    accessToken: 'mock-jwt-token-xyz',
    user: mockUser,
  };

  beforeEach(() => {
    authServiceMock = {
      login: vi.fn(),
      register: vi.fn(),
      getStoredToken: vi.fn(),
      getStoredUser: vi.fn(),
      setStoredSession: vi.fn(),
      clearStoredSession: vi.fn(),
    };

    routerMock = {
      navigate: vi.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        AuthEffects,
        provideMockActions(() => actions$),
        { provide: AuthService, useValue: authServiceMock },
        { provide: Router, useValue: routerMock },
      ],
    });

    effects = TestBed.inject(AuthEffects);
  });

  it('Given AuthActions.login, When authService.login succeeds, Then login$ emits AuthApiActions.loginSuccess', async () => {
    authServiceMock.login.mockReturnValue(of(mockAuthResponse));
    actions$ = of(
      AuthActions.login({
        payload: { email: 'test@example.com', password: 'password123' },
      })
    );

    const emittedActions: Action[] = [];
    effects.login$.subscribe((action) => emittedActions.push(action));

    expect(authServiceMock.login).toHaveBeenCalledWith({
      email: 'test@example.com',
      password: 'password123',
    });
    expect(emittedActions).toEqual([
      AuthApiActions.loginSuccess({ response: mockAuthResponse }),
    ]);
  });

  it('Given AuthActions.login, When authService.login fails, Then login$ emits AuthApiActions.loginFailure', async () => {
    authServiceMock.login.mockReturnValue(
      throwError(() => ({ error: { message: 'Credenciales inválidas' } }))
    );
    actions$ = of(
      AuthActions.login({
        payload: { email: 'test@example.com', password: 'wrong' },
      })
    );

    const emittedActions: Action[] = [];
    effects.login$.subscribe((action) => emittedActions.push(action));

    expect(emittedActions).toEqual([
      AuthApiActions.loginFailure({ error: 'Credenciales inválidas' }),
    ]);
  });

  it('Given AuthApiActions.loginSuccess, When loginSuccess$ executes, Then it saves session and navigates to /projects', () => {
    actions$ = of(AuthApiActions.loginSuccess({ response: mockAuthResponse }));

    effects.loginSuccess$.subscribe();

    expect(authServiceMock.setStoredSession).toHaveBeenCalledWith(
      'mock-jwt-token-xyz',
      mockUser
    );
    expect(routerMock.navigate).toHaveBeenCalledWith(['/projects']);
  });

  it('Given AuthApiActions.loginSuccess for SUPER_ADMIN, When loginSuccess$ executes, Then it saves session and navigates to /admin', () => {
    const adminUser: User = { ...mockUser, systemRole: 'SUPER_ADMIN' };
    const adminResponse: AuthResponse = { accessToken: 'admin-jwt', user: adminUser };
    actions$ = of(AuthApiActions.loginSuccess({ response: adminResponse }));

    effects.loginSuccess$.subscribe();

    expect(authServiceMock.setStoredSession).toHaveBeenCalledWith('admin-jwt', adminUser);
    expect(routerMock.navigate).toHaveBeenCalledWith(['/admin']);
  });

  it('Given AuthActions.logout, When logout$ executes, Then it clears session and navigates to /auth/login', () => {
    actions$ = of(AuthActions.logout());

    effects.logout$.subscribe();

    expect(authServiceMock.clearStoredSession).toHaveBeenCalled();
    expect(routerMock.navigate).toHaveBeenCalledWith(['/auth/login']);
  });

  it('Given stored session exists, When AuthActions.initSession executes, Then initSession$ emits sessionRestored without navigating', () => {
    authServiceMock.getStoredToken.mockReturnValue('mock-jwt-token-xyz');
    authServiceMock.getStoredUser.mockReturnValue(mockUser);
    actions$ = of(AuthActions.initSession());

    const emittedActions: Action[] = [];
    effects.initSession$.subscribe((action) => emittedActions.push(action));

    expect(emittedActions).toEqual([
      AuthApiActions.sessionRestored({ response: mockAuthResponse }),
    ]);
    expect(routerMock.navigate).not.toHaveBeenCalled();
  });
  it('Given no stored session, When AuthActions.initSession executes, Then it emits nothing and does not navigate (public routes stay reachable)', () => {
    authServiceMock.getStoredToken.mockReturnValue(null);
    authServiceMock.getStoredUser.mockReturnValue(null);
    actions$ = of(AuthActions.initSession());

    const emittedActions: Action[] = [];
    effects.initSession$.subscribe((action) => emittedActions.push(action));

    expect(emittedActions).toEqual([]);
    expect(routerMock.navigate).not.toHaveBeenCalled();
    expect(authServiceMock.clearStoredSession).toHaveBeenCalled();
  });
});

