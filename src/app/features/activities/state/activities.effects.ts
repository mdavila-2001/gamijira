import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { Store } from '@ngrx/store';
import {
  catchError,
  concatMap,
  exhaustMap,
  filter,
  map,
  mergeMap,
  switchMap,
  withLatestFrom,
} from 'rxjs/operators';
import { extractHttpErrorMessage } from '../../../core/utils/http-error.utils';
import { AuthApiActions } from '../../auth/state/auth.actions';
import { selectUser } from '../../auth/state/auth.feature';
import { ActivitiesService } from '../services/activities.service';
import {
  ActivitiesApiActions,
  ActivitiesPageActions,
} from './activities.actions';

@Injectable()
export class ActivitiesEffects {
  private readonly actions$ = inject(Actions);
  private readonly activitiesService = inject(ActivitiesService);
  private readonly store = inject(Store);

  loadWorkspaceActivities$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ActivitiesPageActions.enterProjectWorkspace),
      switchMap(({ projectId, date }) =>
        this.activitiesService.getTodayActivities(projectId, date).pipe(
          map((activities) =>
            ActivitiesApiActions.loadActivitiesSuccess({ activities })
          ),
          catchError((err: unknown) =>
            of(
              ActivitiesApiActions.loadActivitiesFailure({
                error: extractHttpErrorMessage(err, 'Error al cargar las actividades.'),
              })
            )
          )
        )
      )
    )
  );

  loadProjectActivities$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ActivitiesPageActions.loadProjectActivities),
      switchMap(({ projectId }) =>
        this.activitiesService.getProjectActivities(projectId).pipe(
          map((activities) =>
            ActivitiesApiActions.loadProjectActivitiesSuccess({ activities })
          ),
          catchError((err: unknown) =>
            of(
              ActivitiesApiActions.loadProjectActivitiesFailure({
                error: extractHttpErrorMessage(err, 'Error al cargar la programación.'),
              })
            )
          )
        )
      )
    )
  );

  refreshScheduleAfterCreate$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ActivitiesApiActions.createActivitySuccess),
      map(({ activity }) =>
        ActivitiesPageActions.loadProjectActivities({ projectId: activity.projectId })
      )
    )
  );

  loadDailyFocus$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ActivitiesPageActions.enterDailyFocus),
      switchMap(({ date }) => {
        return this.activitiesService.getMyDailyActivities(date).pipe(
          map((activities) =>
            ActivitiesApiActions.loadActivitiesSuccess({ activities })
          ),
          catchError((err: unknown) =>
            of(
              ActivitiesApiActions.loadActivitiesFailure({
                error: extractHttpErrorMessage(err, 'Error al cargar las tareas diarias.'),
              })
            )
          )
        );
      })
    )
  );

  createActivity$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ActivitiesPageActions.createActivity),
      exhaustMap(({ payload }) =>
        this.activitiesService.createActivity(payload).pipe(
          map((activity) =>
            ActivitiesApiActions.createActivitySuccess({ activity })
          ),
          catchError((err: unknown) =>
            of(
              ActivitiesApiActions.createActivityFailure({
                error: extractHttpErrorMessage(err, 'Error al crear la actividad.'),
              })
            )
          )
        )
      )
    )
  );

  updateActivity$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ActivitiesPageActions.updateActivity),
      exhaustMap(({ projectId, activityId, payload }) =>
        this.activitiesService.updateActivity(projectId, activityId, payload).pipe(
          map((activity) =>
            ActivitiesApiActions.updateActivitySuccess({ activity })
          ),
          catchError((err: unknown) =>
            of(
              ActivitiesApiActions.updateActivityFailure({
                error: extractHttpErrorMessage(err, 'Error al actualizar la actividad.'),
              })
            )
          )
        )
      )
    )
  );

  refreshAfterUpdate$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ActivitiesApiActions.updateActivitySuccess),
      mergeMap(({ activity }) => [
        ActivitiesPageActions.enterProjectWorkspace({ projectId: activity.projectId }),
        ActivitiesPageActions.loadProjectActivities({ projectId: activity.projectId }),
      ])
    )
  );

  moveActivity$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ActivitiesPageActions.moveActivity),
      concatMap(({ payload }) =>
        this.activitiesService
          .updateActivityStatus(
            payload.projectId,
            payload.activityId,
            payload.status,
            payload.executionDate
          )
          .pipe(
            map((response) => ActivitiesApiActions.moveActivitySuccess({ response })),
            catchError((err: unknown) =>
              of(
                ActivitiesApiActions.moveActivityFailure({
                  activityId: payload.activityId,
                  previousStatus: payload.previousStatus,
                  error: extractHttpErrorMessage(err, 'Error al mover la actividad.'),
                })
              )
            )
          )
      )
    )
  );

  completeActivity$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ActivitiesPageActions.completeActivity),
      concatMap(({ payload }) =>
        this.activitiesService
          .completeActivity(
            payload.projectId,
            payload.activityId,
            payload.executionDate
          )
          .pipe(
            map((response) =>
              ActivitiesApiActions.completeActivitySuccess({ response })
            ),
            catchError((err: unknown) =>
              of(
                ActivitiesApiActions.completeActivityFailure({
                  activityId: payload.activityId,
                  error: extractHttpErrorMessage(err, 'Error al completar la actividad.'),
                })
              )
            )
          )
      )
    )
  );

  syncGamificationOnCompletion$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ActivitiesApiActions.completeActivitySuccess),
      withLatestFrom(this.store.select(selectUser)),
      // Solo si el XP es de quien está en sesión: un dueño que completa la tarea de otro no lo recibe.
      filter(([{ response }, user]) => user?.id === response.beneficiaryUserId),
      map(([{ response }]) =>
        AuthApiActions.updateUserStats({
          totalXp: response.newTotalXp,
          currentStreak: response.currentStreak,
          currentLevel: response.currentLevel,
        })
      )
    )
  );
}
