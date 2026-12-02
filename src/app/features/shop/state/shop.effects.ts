import { DOCUMENT } from '@angular/common';
import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { catchError, distinctUntilChanged, exhaustMap, filter, map, switchMap, tap } from 'rxjs/operators';
import { ShopService } from '../../../core/services/shop.service';
import { extractHttpErrorMessage } from '../../../core/utils/http-error.utils';
import { ActivitiesApiActions } from '../../activities/state/activities.actions';
import { AuthApiActions } from '../../auth/state/auth.actions';
import { CompanionApiActions } from '../../companion/state/companion.actions';
import { EconomyApiActions } from '../../economy/state/economy.actions';
import { ShopApiActions, ShopPageActions } from './shop.actions';
import { selectEquippedPalette } from './shop.feature';

@Injectable()
export class ShopEffects {
  private readonly actions$ = inject(Actions);
  private readonly shop = inject(ShopService);
  private readonly store = inject(Store);
  private readonly document = inject(DOCUMENT);

  /** Carga el catálogo y el inventario al iniciar sesión (la paleta equipada debe verse en todas las pantallas). */
  load$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthApiActions.loginSuccess, AuthApiActions.sessionRestored, ShopPageActions.enter),
      switchMap(() =>
        this.shop.getShop().pipe(
          map((snapshot) => ShopApiActions.loadSuccess({ snapshot })),
          catchError((err: unknown) =>
            of(ShopApiActions.loadFailure({ error: extractHttpErrorMessage(err, 'No se pudo cargar la tienda.') }))
          )
        )
      )
    )
  );

  /** Si un congelador cubrió un día perdido, el inventario cambió. */
  reloadAfterFreeze$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ActivitiesApiActions.completeActivitySuccess),
      filter(({ response }) => (response.streakFreezeUsed ?? 0) > 0),
      map(() => ShopPageActions.enter())
    )
  );

  /** Programar un descanso gasta un pase: el inventario cambió. */
  reloadAfterRestDay$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CompanionApiActions.restDayScheduled),
      map(() => ShopPageActions.enter())
    )
  );

  purchase$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ShopPageActions.confirmPurchase),
      exhaustMap(({ itemId }) =>
        this.shop.purchase(itemId).pipe(
          map((result) => ShopApiActions.purchaseSuccess({ result })),
          catchError((err: unknown) =>
            of(ShopApiActions.actionFailure({ error: extractHttpErrorMessage(err, 'No se pudo completar la compra.') }))
          )
        )
      )
    )
  );

  equip$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ShopPageActions.toggleEquip),
      exhaustMap(({ itemId, equipped }) =>
        this.shop.equip(itemId, equipped).pipe(
          map((inventory) => ShopApiActions.equipSuccess({ inventory })),
          catchError((err: unknown) =>
            of(ShopApiActions.actionFailure({ error: extractHttpErrorMessage(err, 'No se pudo equipar el artículo.') }))
          )
        )
      )
    )
  );

  createCustom$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ShopPageActions.createCustomReward),
      exhaustMap(({ title, price }) =>
        this.shop.createCustomReward(title, price).pipe(
          map((item) => ShopApiActions.customRewardCreated({ item })),
          catchError((err: unknown) =>
            of(ShopApiActions.actionFailure({ error: extractHttpErrorMessage(err, 'No se pudo crear la recompensa.') }))
          )
        )
      )
    )
  );

  deleteCustom$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ShopPageActions.confirmDelete),
      exhaustMap(({ itemId }) =>
        this.shop.deleteCustomReward(itemId).pipe(
          map(() => ShopApiActions.customRewardDeleted({ itemId })),
          catchError((err: unknown) =>
            of(ShopApiActions.actionFailure({ error: extractHttpErrorMessage(err, 'No se pudo eliminar la recompensa.') }))
          )
        )
      )
    )
  );

  /** El saldo sigue siendo del slice `economy`: la compra solo le informa el nuevo valor. */
  syncBalance$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ShopApiActions.purchaseSuccess),
      map(({ result }) => EconomyApiActions.balanceChanged({ coinBalance: result.coinBalance }))
    )
  );

  /** Refleja la paleta equipada en `<html data-palette>`; sin paleta se quita el atributo. */
  applyPalette$ = createEffect(
    () =>
      this.store.select(selectEquippedPalette).pipe(
        distinctUntilChanged(),
        tap((palette) => {
          const root = this.document.documentElement;
          if (palette) root.setAttribute('data-palette', palette);
          else root.removeAttribute('data-palette');
        })
      ),
    { dispatch: false }
  );
}
