import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { map, take } from 'rxjs';
import { selectUser } from '../../features/auth/state/auth.feature';

/** Solo deja entrar a administradores del sistema; el resto vuelve a /projects. */
export const adminGuard: CanActivateFn = () => {
  const store = inject(Store);
  const router = inject(Router);

  return store.select(selectUser).pipe(
    take(1),
    map((user) => (user?.systemRole === 'SUPER_ADMIN' ? true : router.createUrlTree(['/projects'])))
  );
};
