import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { catchError, filter, map, switchMap, withLatestFrom } from 'rxjs/operators';
import { WalletService } from '../../../core/services/wallet.service';
import { extractHttpErrorMessage } from '../../../core/utils/http-error.utils';
import { ActivitiesApiActions } from '../../activities/state/activities.actions';
import { AuthApiActions } from '../../auth/state/auth.actions';
import { selectUser } from '../../auth/state/auth.feature';
import { EconomyApiActions } from './economy.actions';

@Injectable()
export class EconomyEffects {
  private readonly actions$ = inject(Actions);
  private readonly walletService = inject(WalletService);
  private readonly store = inject(Store);

  /** Confirma el saldo con el servidor al iniciar sesión o restaurar una sesión guardada. */
  loadWallet$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthApiActions.loginSuccess, AuthApiActions.sessionRestored),
      switchMap(() =>
        this.walletService.getWallet(1).pipe(
          map(({ coinBalance }) => EconomyApiActions.loadWalletSuccess({ coinBalance })),
          catchError((err: unknown) =>
            of(
              EconomyApiActions.loadWalletFailure({
                error: extractHttpErrorMessage(err, 'No se pudo cargar el saldo de monedas.'),
              })
            )
          )
        )
      )
    )
  );

  /**
   * Al completar una tarea el saldo sale de la respuesta. Solo si el beneficiario es el
   * usuario en sesión: un dueño que completa la tarea de otra persona no recibe esas monedas.
   */
  syncCoinsOnCompletion$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ActivitiesApiActions.completeActivitySuccess),
      withLatestFrom(this.store.select(selectUser)),
      filter(([{ response }, user]) => user?.id === response.beneficiaryUserId),
      map(([{ response }]) => EconomyApiActions.balanceChanged({ coinBalance: response.coinBalance }))
    )
  );
}
