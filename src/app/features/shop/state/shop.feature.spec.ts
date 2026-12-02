import { describe, expect, it } from 'vitest';
import { InventoryEntry, ShopItem } from '../../../core/models/shop.model';
import { AuthActions } from '../../auth/state/auth.actions';
import { ShopApiActions, ShopPageActions } from './shop.actions';
import { initialShopState, selectEquippedPalette, selectEquippedTitle, shopFeature } from './shop.feature';

describe('shopFeature', () => {
  const reduce = shopFeature.reducer;
  const item = (id: string, over: Partial<ShopItem> = {}): ShopItem => ({
    id, code: id, name: id, description: '', category: 'PALETTE', price: 200, minLevel: 1, maxStock: 1, effectKey: id, ...over,
  });
  const loaded = (items: ShopItem[], inventory: InventoryEntry[] = []) =>
    reduce(initialShopState, ShopApiActions.loadSuccess({ snapshot: { items, inventory } }));

  it('arranca vacío y al entrar pide cargar solo la primera vez', () => {
    expect(reduce(undefined, { type: '@@init' })).toEqual(initialShopState);
    expect(reduce(initialShopState, ShopPageActions.enter()).loading).toBe(true);
    expect(reduce(loaded([item('a')]), ShopPageActions.enter()).loading).toBe(false);
  });

  it('guarda catálogo e inventario al cargar', () => {
    const s = loaded([item('a')], [{ itemId: 'a', quantity: 1, isEquipped: false }]);
    expect(s).toMatchObject({ loaded: true, loading: false, items: [{ id: 'a' }], inventory: [{ itemId: 'a' }] });
  });

  it('cambiar de categoría o de artículo cancela la confirmación pendiente', () => {
    let s = reduce(loaded([item('a')]), ShopPageActions.askPurchase({ itemId: 'a' }));
    expect(s).toMatchObject({ selectedId: 'a', confirmingId: 'a' });
    expect(reduce(s, ShopPageActions.selectItem({ itemId: 'b' })).confirmingId).toBeNull();
    s = reduce(s, ShopPageActions.selectCategory({ category: 'TITLE' }));
    expect(s).toMatchObject({ category: 'TITLE', selectedId: null, confirmingId: null });
    expect(reduce(reduce(s, ShopPageActions.askPurchase({ itemId: 'a' })), ShopPageActions.cancelPurchase()).confirmingId).toBeNull();
  });

  it('confirmar bloquea el artículo y la compra lo agrega al inventario y libera el bloqueo', () => {
    let s = reduce(loaded([item('a')]), ShopPageActions.confirmPurchase({ itemId: 'a' }));
    expect(s.busyId).toBe('a');
    s = reduce(s, ShopApiActions.purchaseSuccess({ result: { coinBalance: 10, entry: { itemId: 'a', quantity: 1, isEquipped: false } } }));
    expect(s).toMatchObject({ busyId: null, confirmingId: null, inventory: [{ itemId: 'a', quantity: 1 }] });
  });

  it('comprar un consumible de nuevo reemplaza su fila en vez de duplicarla', () => {
    const s0 = loaded([item('f', { category: 'CONSUMABLE', maxStock: 3 })], [{ itemId: 'f', quantity: 1, isEquipped: false }]);
    const s = reduce(s0, ShopApiActions.purchaseSuccess({ result: { coinBalance: 0, entry: { itemId: 'f', quantity: 2, isEquipped: false } } }));
    expect(s.inventory).toEqual([{ itemId: 'f', quantity: 2, isEquipped: false }]);
  });

  it('un fallo libera el bloqueo, guarda el mensaje y se puede descartar', () => {
    let s = reduce(loaded([item('a')]), ShopPageActions.confirmPurchase({ itemId: 'a' }));
    s = reduce(s, ShopApiActions.actionFailure({ error: 'No tienes monedas suficientes para esta compra.' }));
    expect(s).toMatchObject({ busyId: null, error: 'No tienes monedas suficientes para esta compra.' });
    expect(reduce(s, ShopPageActions.dismissError()).error).toBeNull();
  });

  it('cerrar sesión limpia todo', () => {
    expect(reduce(loaded([item('a')]), AuthActions.logout())).toEqual(initialShopState);
  });

  it('selectores de lo equipado: paleta y título', () => {
    const items = [item('p1', { effectKey: 'arcane' }), item('t1', { category: 'TITLE', name: 'Cronista del equipo', effectKey: 'title' })];
    const inv = [{ itemId: 'p1', quantity: 1, isEquipped: true }, { itemId: 't1', quantity: 1, isEquipped: false }];
    const state = { shop: { ...initialShopState, items, inventory: inv } };
    expect(selectEquippedPalette(state)).toBe('arcane');
    expect(selectEquippedTitle(state)).toBeNull();
    const state2 = { shop: { ...state.shop, inventory: [inv[0], { ...inv[1], isEquipped: true }] } };
    expect(selectEquippedTitle(state2)).toBe('Cronista del equipo');
  });
});
