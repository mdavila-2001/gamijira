import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { catchError, throwError } from 'rxjs';
import { AuthActions } from '../../features/auth/state/auth.actions';
import { AuthService } from '../services/auth.service';

const PUBLIC_AUTH_ENDPOINTS = ['/auth/login', '/auth/register'] as const;

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const store = inject(Store);
  const authService = inject(AuthService);
  const token = authService.getStoredToken();

  // Adjuntar Authorization Bearer si existe token y la petición va a la API
  const authReq =
    token && req.url.includes('/api/')
      ? req.clone({
          setHeaders: {
            Authorization: `Bearer ${token}`,
          },
        })
      : req;

  return next(authReq).pipe(
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse && error.status === 401) {
        // Excluir endpoints públicos de autenticación para evitar loops innecesarios
        const isAuthEndpoint = PUBLIC_AUTH_ENDPOINTS.some((path) =>
          req.url.includes(path)
        );

        if (!isAuthEndpoint) {
          store.dispatch(AuthActions.logout());
        }
      }
      return throwError(() => error);
    })
  );
};

