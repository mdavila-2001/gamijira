import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';
import { AvatarService } from '../../../core/services/avatar.service';
import { extractHttpErrorMessage } from '../../../core/utils/http-error.utils';
import { AuthApiActions } from '../../auth/state/auth.actions';
import { AvatarApiActions, AvatarPageActions } from './avatar.actions';

@Injectable()
export class AvatarEffects {
  private readonly actions$ = inject(Actions);
  private readonly avatar = inject(AvatarService);

  load$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthApiActions.loginSuccess, AuthApiActions.sessionRestored, AvatarApiActions.failure),
      switchMap(() =>
        this.avatar.get().pipe(
          map(({ avatarConfig }) => AvatarApiActions.loadSuccess({ config: avatarConfig })),
          catchError((err: unknown) => of(AvatarApiActions.failure({ error: extractHttpErrorMessage(err, 'No se pudo cargar tu avatar.') })))
        )
      )
    )
  );

  update$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AvatarPageActions.update),
      // switchMap: si cambias de opción rápido, solo importa la última.
      switchMap(({ patch }) =>
        this.avatar.update(patch).pipe(
          map(({ avatarConfig }) => AvatarApiActions.updateSuccess({ config: avatarConfig })),
          catchError((err: unknown) => of(AvatarApiActions.failure({ error: extractHttpErrorMessage(err, 'No se pudo guardar tu avatar.') })))
        )
      )
    )
  );
}
