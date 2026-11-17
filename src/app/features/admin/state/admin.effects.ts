import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Action, Store } from '@ngrx/store';
import { merge, of, OperatorFunction } from 'rxjs';
import {
  catchError,
  debounceTime,
  exhaustMap,
  filter,
  map,
  switchMap,
  withLatestFrom,
} from 'rxjs/operators';
import { AuthApiActions } from '../../auth/state/auth.actions';
import { selectUser } from '../../auth/state/auth.feature';
import { AdminService } from '../services/admin.service';
import { AdminApiActions, AdminPageActions } from './admin.actions';

type HttpFailure = { error?: { message?: string | string[] }; message?: string };

export function describeAdminError(err: HttpFailure, fallback: string): string {
  const detail = err.error?.message;
  if (Array.isArray(detail)) return detail.join(' · ');
  return detail || err.message || fallback;
}

const SEARCH_DEBOUNCE_MS = 300;

@Injectable()
export class AdminEffects {
  private readonly actions$ = inject(Actions);
  private readonly store = inject(Store);
  private readonly adminService = inject(AdminService);

  private failure<T extends Action>(
    fallback: string
  ): OperatorFunction<T, T | ReturnType<typeof AdminApiActions.requestFailure>> {
    return catchError((err: HttpFailure) =>
      of(AdminApiActions.requestFailure({ error: describeAdminError(err, fallback) }))
    );
  }

  enter$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AdminPageActions.enter),
      switchMap(() =>
        merge(
          this.adminService
            .getUsers()
            .pipe(map((users) => AdminApiActions.loadUsersSuccess({ users })), this.failure('Error al cargar usuarios')),
          this.adminService
            .getActivities()
            .pipe(
              map((activities) => AdminApiActions.loadActivitiesSuccess({ activities })),
              this.failure('Error al cargar actividades')
            ),
          this.adminService
            .getSettings()
            .pipe(map((settings) => AdminApiActions.loadSettingsSuccess({ settings })), this.failure('Error al cargar las reglas')),
          this.adminService
            .getStats()
            .pipe(map((stats) => AdminApiActions.loadStatsSuccess({ stats })), this.failure('Error al cargar estadísticas'))
        )
      )
    )
  );

  searchUsers$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AdminPageActions.searchUsers),
      debounceTime(SEARCH_DEBOUNCE_MS),
      switchMap(({ search }) =>
        this.adminService
          .getUsers(search)
          .pipe(map((users) => AdminApiActions.loadUsersSuccess({ users })), this.failure('Error al buscar usuarios'))
      )
    )
  );

  searchActivities$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AdminPageActions.searchActivities),
      debounceTime(SEARCH_DEBOUNCE_MS),
      switchMap(({ search }) =>
        this.adminService
          .getActivities(search)
          .pipe(
            map((activities) => AdminApiActions.loadActivitiesSuccess({ activities })),
            this.failure('Error al buscar actividades')
          )
      )
    )
  );

  adjustXp$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AdminPageActions.adjustXp),
      exhaustMap(({ userId, delta, reason }) =>
        this.adminService
          .adjustXp(userId, delta, reason)
          .pipe(map((user) => AdminApiActions.adjustXpSuccess({ user })), this.failure('Error al ajustar el XP'))
      )
    )
  );

  setRole$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AdminPageActions.setRole),
      exhaustMap(({ userId, systemRole }) =>
        this.adminService
          .setRole(userId, systemRole)
          .pipe(map((user) => AdminApiActions.setRoleSuccess({ user })), this.failure('Error al cambiar el rol'))
      )
    )
  );

  updateActivityXp$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AdminPageActions.updateActivityXp),
      exhaustMap(({ activityId, xpReward }) =>
        this.adminService
          .updateActivityXp(activityId, xpReward)
          .pipe(
            map((activity) => AdminApiActions.updateActivityXpSuccess({ activity })),
            this.failure('Error al actualizar el XP de la actividad')
          )
      )
    )
  );

  saveSettings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AdminPageActions.saveSettings),
      exhaustMap(({ settings }) =>
        this.adminService
          .saveSettings(settings)
          .pipe(
            map((saved) => AdminApiActions.saveSettingsSuccess({ settings: saved })),
            this.failure('Error al guardar las reglas')
          )
      )
    )
  );

  /** Si el admin se ajusta su propio XP, la barra superior debe reflejarlo. */
  syncOwnStats$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AdminApiActions.adjustXpSuccess),
      withLatestFrom(this.store.select(selectUser)),
      filter(([{ user }, me]) => me?.id === user.id),
      map(([{ user }]) =>
        AuthApiActions.updateUserStats({
          totalXp: user.totalXp,
          currentStreak: user.currentStreak,
          currentLevel: user.currentLevel,
        })
      )
    )
  );
}

