import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { EMPTY, of } from 'rxjs';
import { catchError, exhaustMap, map, tap } from 'rxjs/operators';
import { AuthService } from '../../../core/services/auth.service';
import { AuthActions, AuthApiActions } from './auth.actions';

@Injectable()
export class AuthEffects {
  private readonly actions$ = inject(Actions);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  login$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.login),
      exhaustMap(({ payload }) =>
        this.authService.login(payload).pipe(
          map((response) => AuthApiActions.loginSuccess({ response })),
          catchError((err: { error?: { message?: string }; message?: string }) => {
            const errorMessage =
              err.error?.message || err.message || 'Login failed. Please check your credentials.';
            return of(AuthApiActions.loginFailure({ error: errorMessage }));
          })
        )
      )
    )
  );

  loginSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AuthApiActions.loginSuccess),
        tap(({ response }) => {
          this.authService.setStoredSession(response.accessToken, response.user);
          const target = response.user.systemRole === 'SUPER_ADMIN' ? '/admin' : '/projects';
          this.router.navigate([target]);
        })
      ),
    { dispatch: false }
  );

  register$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.register),
      exhaustMap(({ payload }) =>
        this.authService.register(payload).pipe(
          map((user) => AuthApiActions.registerSuccess({ user })),
          catchError((err: { error?: { message?: string }; message?: string }) => {
            const errorMessage =
              err.error?.message || err.message || 'Registration failed. Please try again.';
            return of(AuthApiActions.registerFailure({ error: errorMessage }));
          })
        )
      )
    )
  );

  registerSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AuthApiActions.registerSuccess),
        tap(() => {
          this.router.navigate(['/auth/login'], {
            queryParams: { registered: 'true' },
          });
        })
      ),
    { dispatch: false }
  );

  logout$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AuthActions.logout),
        tap(() => {
          this.authService.clearStoredSession();
          this.router.navigate(['/auth/login']);
        })
      ),
    { dispatch: false }
  );

  initSession$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.initSession),
      exhaustMap(() => {
        const token = this.authService.getStoredToken();
        const user = this.authService.getStoredUser();

        if (token && user) {
          // Restaurar la sesión NO es un login: no debe navegar a /projects, para
          // que recargar una pantalla (p. ej. un proyecto) se quede donde está.
          return of(
            AuthApiActions.sessionRestored({
              response: { accessToken: token, user },
            })
          );
        }

        // Sin sesión válida: se limpian restos y NO se navega. Las rutas públicas
        // (/auth/register, /auth/login) deben seguir accesibles; authGuard protege el resto.
        this.authService.clearStoredSession();
        return EMPTY;
      })
    )
  );

  updateUserStats$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AuthApiActions.updateUserStats),
        tap(({ totalXp, currentStreak, currentLevel }) => {
          const user = this.authService.getStoredUser();
          const token = this.authService.getStoredToken();
          if (user && token) {
            this.authService.setStoredSession(token, {
              ...user,
              totalXp,
              currentStreak,
              currentLevel,
            });
          }
        })
      ),
    { dispatch: false }
  );
}
