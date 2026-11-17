import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { combineLatest, map, take } from 'rxjs';
import { selectIsAuthenticated, selectUser } from '../../features/auth/state/auth.feature';

export const guestGuard: CanActivateFn = () => {
  const store = inject(Store);
  const router = inject(Router);

  return combineLatest([store.select(selectIsAuthenticated), store.select(selectUser)]).pipe(
    take(1),
    map(([isAuthenticated, user]) => {
      if (!isAuthenticated) {
        return true;
      }
      return router.createUrlTree([user?.systemRole === 'SUPER_ADMIN' ? '/admin' : '/projects']);
    })
  );
};

