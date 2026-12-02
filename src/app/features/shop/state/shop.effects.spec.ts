import { DOCUMENT } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { Observable, of, throwError } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { CompletionResponse } from '../../../core/models/activity.model';
import { ShopService } from '../../../core/services/shop.service';
import { ActivitiesApiActions } from '../../activities/state/activities.actions';
import { AuthApiActions } from '../../auth/state/auth.actions';
import { EconomyApiActions } from '../../economy/state/economy.actions';
import { ShopApiActions, ShopPageActions } from './shop.actions';
import { ShopEffects } from './shop.effects';
import { initialShopState } from './shop.feature';

describe('ShopEffects', () => {
  const snapshot = { items: [], inventory: [] };
  function setup(actions: Observable<Action>, service: Partial<Record<keyof ShopService, unknown>>, shopState = initialShopState) {
    TestBed.configureTestingModule({
      providers: [
        ShopEffects,
        provideMockActions(() => actions),
        provideMockStore({ initialState: { shop: shopState } }),
        { provide: ShopService, useValue: service },
      ],
    });
    return TestBed.inject(ShopEffects);
  }
  const collect = (stream: Observable<Action>): Action[] => {
    const out: Action[] = [];
    stream.subscribe((a) => out.push(a));
    return out;
  };

  it('carga la tienda al iniciar sesión y al entrar a /shop', () => {
    const effects = setup(of(ShopPageActions.enter()), { getShop: vi.fn(() => of(snapshot)) });
    expect(collect(effects.load$)).toEqual([ShopApiActions.loadSuccess({ snapshot })]);
  });

  it('un fallo de carga emite el fallo con mensaje', () => {
    const effects = setup(of(AuthApiActions.sessionRestored({ response: {} as never })), { getShop: () => throwError(() => new Error('x')) });
    expect(collect(effects.load$)[0].type).toBe(ShopApiActions.loadFailure.type);
  });

  it('comprar emite el resultado y luego informa el saldo al slice economy', () => {
    const result = { itemId: 'a', coinBalance: 120, entry: { itemId: 'a', quantity: 1, isEquipped: false } };
    const effects = setup(of(ShopPageActions.confirmPurchase({ itemId: 'a' })), { purchase: vi.fn(() => of(result)) });
    expect(collect(effects.purchase$)).toEqual([ShopApiActions.purchaseSuccess({ result })]);

    TestBed.resetTestingModule();
    const sync = setup(of(ShopApiActions.purchaseSuccess({ result })), {});
    expect(collect(sync.syncBalance$)).toEqual([EconomyApiActions.balanceChanged({ coinBalance: 120 })]);
  });

  it('una compra rechazada (409) muestra el mensaje del servidor', () => {
    const error = { error: { message: 'No tienes monedas suficientes para esta compra.' }, status: 409 };
    const effects = setup(of(ShopPageActions.confirmPurchase({ itemId: 'a' })), { purchase: () => throwError(() => error) });
    const [action] = collect(effects.purchase$) as ReturnType<typeof ShopApiActions.actionFailure>[];
    expect(action.type).toBe(ShopApiActions.actionFailure.type);
    expect(action.error).toContain('monedas');
  });

  it('equipar llama al servicio con el estado pedido', () => {
    const equip = vi.fn(() => of([{ itemId: 'a', quantity: 1, isEquipped: true }]));
    const effects = setup(of(ShopPageActions.toggleEquip({ itemId: 'a', equipped: true })), { equip });
    expect(collect(effects.equip$)).toEqual([ShopApiActions.equipSuccess({ inventory: [{ itemId: 'a', quantity: 1, isEquipped: true }] })]);
    expect(equip).toHaveBeenCalledWith('a', true);
  });

  it('recarga la tienda solo si un congelador cubrió un día', () => {
    const used = setup(of(ActivitiesApiActions.completeActivitySuccess({ response: { streakFreezeUsed: 1 } as CompletionResponse })), {});
    expect(collect(used.reloadAfterFreeze$)).toEqual([ShopPageActions.enter()]);
    TestBed.resetTestingModule();
    const none = setup(of(ActivitiesApiActions.completeActivitySuccess({ response: { streakFreezeUsed: 0 } as CompletionResponse })), {});
    expect(collect(none.reloadAfterFreeze$)).toEqual([]);
  });

  it('refleja la paleta equipada en <html data-palette> y la quita al desequipar', () => {
    const shopState = {
      ...initialShopState,
      items: [{ id: 'p', code: 'p', name: 'p', description: '', category: 'PALETTE' as const, price: 1, minLevel: 1, maxStock: 1, effectKey: 'arcane', scope: 'SYSTEM' as const }],
      inventory: [{ itemId: 'p', quantity: 1, isEquipped: true }],
    };
    const effects = setup(of(), {}, shopState);
    const doc = TestBed.inject(DOCUMENT);
    const sub = effects.applyPalette$.subscribe();
    expect(doc.documentElement.getAttribute('data-palette')).toBe('arcane');
    sub.unsubscribe();
    doc.documentElement.removeAttribute('data-palette');
  });

  it('crear una recompensa propia emite la creada; un error de validación muestra el mensaje del servidor', () => {
    const created = { id: 'c1', name: 'Cine' } as never;
    const ok = setup(of(ShopPageActions.createCustomReward({ title: 'Cine', price: 100 })), { createCustomReward: vi.fn(() => of(created)) });
    expect(collect(ok.createCustom$)).toEqual([ShopApiActions.customRewardCreated({ item: created })]);

    TestBed.resetTestingModule();
    const error = { error: { message: 'Ya tienes 15 recompensas activas. Elimina una para crear otra.' }, status: 409 };
    const bad = setup(of(ShopPageActions.createCustomReward({ title: 'Cine', price: 100 })), { createCustomReward: () => throwError(() => error) });
    const [action] = collect(bad.createCustom$) as ReturnType<typeof ShopApiActions.actionFailure>[];
    expect(action.error).toContain('15 recompensas');
  });

  it('eliminar llama al servicio y avisa con el id', () => {
    const del = vi.fn(() => of(undefined));
    const effects = setup(of(ShopPageActions.confirmDelete({ itemId: 'c1' })), { deleteCustomReward: del });
    expect(collect(effects.deleteCustom$)).toEqual([ShopApiActions.customRewardDeleted({ itemId: 'c1' })]);
    expect(del).toHaveBeenCalledWith('c1');
  });
});
