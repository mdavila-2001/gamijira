import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { AuthResponse, LoginPayload, RegisterPayload } from '../../../core/models/auth.model';
import { User } from '../../../core/models/user.model';

export const AuthActions = createActionGroup({
  source: 'Auth Page',
  events: {
    Login: props<{ payload: LoginPayload }>(),
    Register: props<{ payload: RegisterPayload }>(),
    Logout: emptyProps(),
    'Init Session': emptyProps(),
  },
});

export const AuthApiActions = createActionGroup({
  source: 'Auth API',
  events: {
    'Login Success': props<{ response: AuthResponse }>(),
    'Session Restored': props<{ response: AuthResponse }>(),
    'Login Failure': props<{ error: string }>(),
    'Register Success': props<{ user: User }>(),
    'Register Failure': props<{ error: string }>(),
    'Update User Stats': props<{
      totalXp: number;
      currentStreak: number;
      currentLevel: number;
    }>(),
  },
});
