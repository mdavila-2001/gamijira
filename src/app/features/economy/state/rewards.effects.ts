import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { catchError, exhaustMap, map, switchMap, withLatestFrom } from 'rxjs/operators';
import { RewardsService } from '../../../core/services/rewards.service';
import { extractHttpErrorMessage } from '../../../core/utils/http-error.utils';
import { ActivitiesApiActions } from '../../activities/state/activities.actions';
import { AuthApiActions } from '../../auth/state/auth.actions';
import { EconomyApiActions } from './economy.actions';
import { RewardsApiActions, RewardsPageActions } from './rewards.actions';
import { selectBossProjectId } from './rewards.feature';

@Injectable()
export class RewardsEffects {
  private readonly actions$ = inject(Actions);
  private readonly rewards = inject(RewardsService);
  private readonly store = inject(Store);

  loadBoss$ = createEffect(() =>
    this.actions$.pipe(
      ofType(RewardsPageActions.loadBoss),
      switchMap(({ projectId }) =>
        this.rewards.getBoss(projectId).pipe(
          map((boss) => RewardsApiActions.loadBossSuccess({ projectId, boss })),
          catchError((err: unknown) =>
            of(RewardsApiActions.loadBossFailure({ error: extractHttpErrorMessage(err, 'No se pudo cargar el Boss.') }))
          )
        )
      )
    )
  );

  loadQuests$ = createEffect(() =>
    this.actions$.pipe(
      ofType(RewardsPageActions.loadQuests, AuthApiActions.loginSuccess, AuthApiActions.sessionRestored),
      switchMap(() =>
        this.rewards.getQuests().pipe(
          map((quests) => RewardsApiActions.loadQuestsSuccess({ quests })),
          catchError((err: unknown) =>
            of(RewardsApiActions.loadQuestsFailure({ error: extractHttpErrorMessage(err, 'No se pudieron cargar las misiones.') }))
          )
        )
      )
    )
  );

  /** Crear, completar o mover una tarea cambia la vida del Boss y el progreso de las misiones. */
  refreshAfterProgress$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        ActivitiesApiActions.createActivitySuccess,
        ActivitiesApiActions.completeActivitySuccess,
        ActivitiesApiActions.moveActivitySuccess
      ),
      withLatestFrom(this.store.select(selectBossProjectId)),
      switchMap(([, projectId]) =>
        projectId
          ? [RewardsPageActions.loadQuests(), RewardsPageActions.loadContract(), RewardsPageActions.loadBoss({ projectId })]
          : [RewardsPageActions.loadQuests(), RewardsPageActions.loadContract()]
      )
    )
  );

  loadContract$ = createEffect(() =>
    this.actions$.pipe(
      ofType(RewardsPageActions.loadContract, AuthApiActions.loginSuccess, AuthApiActions.sessionRestored),
      switchMap(() =>
        this.rewards.getContractToday().pipe(
          map((today) => RewardsApiActions.loadContractSuccess({ today })),
          catchError((err: unknown) =>
            of(RewardsApiActions.claimFailure({ error: extractHttpErrorMessage(err, 'No se pudo cargar el pacto de hoy.') }))
          )
        )
      )
    )
  );

  createContract$ = createEffect(() =>
    this.actions$.pipe(
      ofType(RewardsPageActions.confirmContract),
      exhaustMap(({ stakeCoins }) =>
        this.rewards.createContract(stakeCoins).pipe(
          // Sellar descuenta la apuesta: el saldo nuevo lo informa el servidor.
          switchMap(({ contract, coinBalance }) => [
            RewardsApiActions.createContractSuccess({ contract, coinBalance }),
            RewardsPageActions.loadContract(),
          ]),
          catchError((err: unknown) =>
            of(RewardsApiActions.claimFailure({ error: extractHttpErrorMessage(err, 'No se pudo sellar el pacto.') }))
          )
        )
      )
    )
  );

  claimContract$ = createEffect(() =>
    this.actions$.pipe(
      ofType(RewardsPageActions.claimContract),
      exhaustMap(() =>
        this.rewards.claimContract().pipe(
          map((result) => RewardsApiActions.claimContractSuccess({ result })),
          catchError((err: unknown) =>
            of(RewardsApiActions.claimFailure({ error: extractHttpErrorMessage(err, 'No se pudo cobrar el pacto.') }))
          )
        )
      )
    )
  );

  claimBoss$ = createEffect(() =>
    this.actions$.pipe(
      ofType(RewardsPageActions.claimBoss),
      exhaustMap(({ projectId }) =>
        this.rewards.claimBoss(projectId).pipe(
          map((result) => RewardsApiActions.claimBossSuccess({ result })),
          catchError((err: unknown) =>
            of(RewardsApiActions.claimFailure({ error: extractHttpErrorMessage(err, 'No se pudo abrir el cofre.') }))
          )
        )
      )
    )
  );

  claimQuest$ = createEffect(() =>
    this.actions$.pipe(
      ofType(RewardsPageActions.claimQuest),
      exhaustMap(({ code }) =>
        this.rewards.claimQuest(code).pipe(
          map((result) => RewardsApiActions.claimQuestSuccess({ code, result })),
          catchError((err: unknown) =>
            of(RewardsApiActions.claimFailure({ error: extractHttpErrorMessage(err, 'No se pudo reclamar la misión.') }))
          )
        )
      )
    )
  );

  /** Tras cobrar, el saldo sale de la respuesta; el slice `economy` sigue siendo el único dueño del saldo. */
  syncBalance$ = createEffect(() =>
    this.actions$.pipe(
      ofType(RewardsApiActions.claimBossSuccess, RewardsApiActions.claimQuestSuccess, RewardsApiActions.claimContractSuccess),
      map(({ result }) => EconomyApiActions.balanceChanged({ coinBalance: result.coinBalance }))
    )
  );

  syncBalanceOnContract$ = createEffect(() =>
    this.actions$.pipe(
      ofType(RewardsApiActions.createContractSuccess),
      map(({ coinBalance }) => EconomyApiActions.balanceChanged({ coinBalance }))
    )
  );
}
