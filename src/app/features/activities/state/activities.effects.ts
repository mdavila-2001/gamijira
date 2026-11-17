import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { catchError, concatMap, exhaustMap, map, switchMap } from 'rxjs/operators';
import { AuthApiActions } from '../../auth/state/auth.actions';
import { ActivitiesService } from '../services/activities.service';
import {
  ActivitiesApiActions,
  ActivitiesPageActions,
} from './activities.actions';

@Injectable()
export class ActivitiesEffects {
  private readonly actions$ = inject(Actions);
  private readonly activitiesService = inject(ActivitiesService);

  loadWorkspaceActivities$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ActivitiesPageActions.enterProjectWorkspace),
      switchMap(({ projectId, date }) =>
        this.activitiesService.getTodayActivities(projectId, date).pipe(
          map((activities) =>
            ActivitiesApiActions.loadActivitiesSuccess({ activities })
          ),
          catchError((err: { error?: { message?: string }; message?: string }) => {
            const errorMessage =
              err.error?.message || err.message || 'Error al cargar actividades';
            return of(
              ActivitiesApiActions.loadActivitiesFailure({ error: errorMessage })
            );
          })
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
          catchError((err: { error?: { message?: string }; message?: string }) =>
            of(
              ActivitiesApiActions.loadProjectActivitiesFailure({
                error: err.error?.message || err.message || 'Error al cargar la programación',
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
      switchMap((action) => {
        const date =
          action && typeof action === 'object' && 'date' in action
            ? (action.date as string | undefined)
            : undefined;
        return this.activitiesService.getMyDailyActivities(date).pipe(
          map((activities) =>
            ActivitiesApiActions.loadActivitiesSuccess({ activities })
          ),
          catchError((err: { error?: { message?: string }; message?: string }) => {
            const errorMessage =
              err.error?.message || err.message || 'Error al cargar tareas diarias';
            return of(
              ActivitiesApiActions.loadActivitiesFailure({ error: errorMessage })
            );
          })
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
          catchError((err: { error?: { message?: string }; message?: string }) => {
            const errorMessage =
              err.error?.message || err.message || 'Error al crear la actividad';
            return of(
              ActivitiesApiActions.createActivityFailure({ error: errorMessage })
            );
          })
        )
      )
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
            catchError((err: { error?: { message?: string }; message?: string }) =>
              of(
                ActivitiesApiActions.moveActivityFailure({
                  activityId: payload.activityId,
                  previousStatus: payload.previousStatus,
                  error:
                    err.error?.message || err.message || 'Error al mover la actividad',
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
            catchError(
              (err: { error?: { message?: string }; message?: string }) => {
                const errorMessage =
                  err.error?.message ||
                  err.message ||
                  'Error al completar la actividad';
                return of(
                  ActivitiesApiActions.completeActivityFailure({
                    activityId: payload.activityId,
                    error: errorMessage,
                  })
                );
              }
            )
          )
      )
    )
  );

  syncGamificationOnCompletion$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ActivitiesApiActions.completeActivitySuccess),
      map(({ response }) =>
        AuthApiActions.updateUserStats({
          totalXp: response.newTotalXp,
          currentStreak: response.currentStreak,
          currentLevel: response.currentLevel,
        })
      )
    )
  );
}
