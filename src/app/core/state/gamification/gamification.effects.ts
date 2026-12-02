import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';
import { AuthApiActions } from '../../../features/auth/state/auth.actions';
import { GamificationService } from '../../services/gamification.service';
import { extractHttpErrorMessage } from '../../utils/http-error.utils';
import { GamificationApiActions } from './gamification.actions';

@Injectable()
export class GamificationEffects {
  private readonly actions$ = inject(Actions);
  private readonly gamificationService = inject(GamificationService);

  /** Al iniciar sesión o restaurar una sesión guardada se cargan las reglas vigentes. */
  loadSettings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthApiActions.loginSuccess, AuthApiActions.sessionRestored),
      switchMap(() =>
        this.gamificationService.getSettings().pipe(
          map((settings) => GamificationApiActions.loadSettingsSuccess({ settings })),
          // Si falla no se interrumpe nada: se siguen usando los valores por defecto.
          catchError((err: unknown) =>
            of(
              GamificationApiActions.loadSettingsFailure({
                error: extractHttpErrorMessage(err, 'No se pudieron cargar las reglas de gamificación.'),
              })
            )
          )
        )
      )
    )
  );
}
