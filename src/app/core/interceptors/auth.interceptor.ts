import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { catchError, throwError } from 'rxjs';
import { AuthActions } from '../../features/auth/state/auth.actions';
import { AuthService } from '../services/auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const store = inject(Store);
  const authService = inject(AuthService);
  const token = authService.getStoredToken();

  let authReq = req;

  // Adjuntar Authorization Bearer si existe token y la petición va a la API
  if (token && req.url.includes('/api/')) {
    authReq = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`,
      },
    });
  }

  return next(authReq).pipe(
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse && error.status === 401) {
        // Excluir endpoints públicos de autenticación para evitar loops innecesarios
        const isAuthEndpoint =
          req.url.includes('/auth/login') || req.url.includes('/auth/register');

        if (!isAuthEndpoint) {
          store.dispatch(AuthActions.logout());
        }
      }
      return throwError(() => error);
    })
  );
};

