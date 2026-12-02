import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { of, timer } from 'rxjs';
import { catchError, exhaustMap, map, switchMap, takeUntil, tap, withLatestFrom } from 'rxjs/operators';
import { CompanionService } from '../../../core/services/companion.service';
import { extractHttpErrorMessage } from '../../../core/utils/http-error.utils';
import { EconomyApiActions } from '../../economy/state/economy.actions';
import { FocusApiActions, FocusPageActions } from './focus.actions';
import { selectFocusSession } from './focus.feature';

@Injectable()
export class FocusEffects {
  private readonly actions$ = inject(Actions);
  private readonly companion = inject(CompanionService);
  private readonly store = inject(Store);
  private readonly router = inject(Router);

  start$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FocusPageActions.start),
      exhaustMap(({ minutes }) =>
        this.companion.startFocus(minutes).pipe(
          map((session) => FocusApiActions.started({ session })),
          catchError((err: unknown) =>
            of(FocusApiActions.failure({ error: extractHttpErrorMessage(err, 'No se pudo iniciar el enfoque.') }))
          )
        )
      )
    )
  );

  /** Al empezar, se pasa a la pantalla de enfoque. */
  openAfterStart$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(FocusApiActions.started),
        tap(({ session }) => void this.router.navigate(['/focus', session.id]))
      ),
    { dispatch: false }
  );

  load$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FocusPageActions.enter),
      switchMap(({ id }) =>
        this.companion.getFocus(id).pipe(
          map((session) => FocusApiActions.loaded({ session })),
          catchError((err: unknown) =>
            of(FocusApiActions.failure({ error: extractHttpErrorMessage(err, 'No se encontró este enfoque.') }))
          )
        )
      )
    )
  );

  /** Un reloj de 1 s solo mientras la pantalla de enfoque está abierta. */
  tick$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FocusPageActions.enter),
      switchMap(() =>
        timer(0, 1000).pipe(
          map(() => FocusPageActions.tick({ now: Date.now() })),
          takeUntil(this.actions$.pipe(ofType(FocusPageActions.leave)))
        )
      )
    )
  );

  complete$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FocusPageActions.complete),
      withLatestFrom(this.store.select(selectFocusSession)),
      exhaustMap(([, session]) =>
        session
          ? this.companion.completeFocus(session.id).pipe(
              map((completion) => FocusApiActions.completed({ completion })),
              catchError((err: unknown) =>
                of(FocusApiActions.failure({ error: extractHttpErrorMessage(err, 'No se pudo cerrar el enfoque.') }))
              )
            )
          : of(FocusApiActions.failure({ error: 'No hay un enfoque abierto.' }))
      )
    )
  );

  abandon$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FocusPageActions.confirmAbandon),
      withLatestFrom(this.store.select(selectFocusSession)),
      exhaustMap(([, session]) =>
        session
          ? this.companion.abandonFocus(session.id).pipe(
              map((s) => FocusApiActions.abandoned({ session: s })),
              catchError((err: unknown) =>
                of(FocusApiActions.failure({ error: extractHttpErrorMessage(err, 'No se pudo abandonar el enfoque.') }))
              )
            )
          : of(FocusApiActions.failure({ error: 'No hay un enfoque abierto.' }))
      )
    )
  );

  syncBalance$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FocusApiActions.completed),
      map(({ completion }) => EconomyApiActions.balanceChanged({ coinBalance: completion.coinBalance }))
    )
  );
}
