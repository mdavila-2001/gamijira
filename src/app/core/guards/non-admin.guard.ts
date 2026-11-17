import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { map, take } from 'rxjs';
import { selectUser } from '../../features/auth/state/auth.feature';

/** Impide que un SUPER_ADMIN acceda a vistas de jugador; lo redirige a /admin. */
export const nonAdminGuard: CanActivateFn = () => {
  const store = inject(Store);
  const router = inject(Router);

  return store.select(selectUser).pipe(
    take(1),
    map((user) => (user?.systemRole === 'SUPER_ADMIN' ? router.createUrlTree(['/admin']) : true))
  );
};
