import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { forkJoin, of } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';
import { ProfileService } from '../../../core/services/profile.service';
import { WalletService } from '../../../core/services/wallet.service';
import { extractHttpErrorMessage } from '../../../core/utils/http-error.utils';
import { ProfileApiActions, ProfilePageActions } from './profile.actions';

@Injectable()
export class ProfileEffects {
  private readonly actions$ = inject(Actions);
  private readonly profile = inject(ProfileService);
  private readonly wallet = inject(WalletService);

  load$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProfilePageActions.enter),
      switchMap(() =>
        forkJoin({ summary: this.profile.getSummary(), wallet: this.wallet.getWallet(20) }).pipe(
          map(({ summary, wallet }) => ProfileApiActions.loadSuccess({ summary, transactions: wallet.transactions })),
          catchError((err: unknown) =>
            of(ProfileApiActions.loadFailure({ error: extractHttpErrorMessage(err, 'No se pudo cargar tu ficha.') }))
          )
        )
      )
    )
  );
}
