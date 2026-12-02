import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { catchError, exhaustMap, map, switchMap } from 'rxjs/operators';
import { CompanionService } from '../../../core/services/companion.service';
import { extractHttpErrorMessage } from '../../../core/utils/http-error.utils';
import { ActivitiesApiActions } from '../../activities/state/activities.actions';
import { AuthApiActions } from '../../auth/state/auth.actions';
import { FocusApiActions } from '../../focus/state/focus.actions';
import { CompanionApiActions, CompanionPageActions } from './companion.actions';

@Injectable()
export class CompanionEffects {
  private readonly actions$ = inject(Actions);
  private readonly companion = inject(CompanionService);

  /** Carga al abrir sesión y se refresca cuando algo cambia su ánimo: completar o mover una tarea, o un enfoque. */
  load$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        CompanionPageActions.load,
        AuthApiActions.loginSuccess,
        AuthApiActions.sessionRestored,
        ActivitiesApiActions.createActivitySuccess,
        ActivitiesApiActions.completeActivitySuccess,
        ActivitiesApiActions.moveActivitySuccess,
        FocusApiActions.started,
        FocusApiActions.completed,
        FocusApiActions.abandoned,
        CompanionApiActions.restDayScheduled
      ),
      switchMap(() =>
        this.companion.getCompanion().pipe(
          map((summary) => CompanionApiActions.loadSuccess({ summary })),
          catchError((err: unknown) =>
            of(CompanionApiActions.loadFailure({ error: extractHttpErrorMessage(err, 'No se pudo cargar a Kibo.') }))
          )
        )
      )
    )
  );

  scheduleRestDay$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CompanionPageActions.confirmRestDay),
      exhaustMap(() =>
        this.companion.scheduleRestDay().pipe(
          map((result) => CompanionApiActions.restDayScheduled({ result })),
          catchError((err: unknown) =>
            of(CompanionApiActions.restDayFailure({ error: extractHttpErrorMessage(err, 'No se pudo programar el descanso.') }))
          )
        )
      )
    )
  );
}
