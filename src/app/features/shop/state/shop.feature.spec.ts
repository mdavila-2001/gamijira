import { describe, expect, it } from 'vitest';
import { InventoryEntry, ShopItem } from '../../../core/models/shop.model';
import { AuthActions } from '../../auth/state/auth.actions';
import { ShopApiActions, ShopPageActions } from './shop.actions';
import { initialShopState, selectCustomRewards, selectEquippedPalette, selectBackpack, selectEquippedTitle, selectSystemShopItems, shopFeature } from './shop.feature';

describe('shopFeature', () => {
  const reduce = shopFeature.reducer;
  const item = (id: string, over: Partial<ShopItem> = {}): ShopItem => ({
    id, code: id, name: id, description: '', category: 'PALETTE', price: 200, minLevel: 1, maxStock: 1, effectKey: id, scope: 'SYSTEM', ...over,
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
    s = reduce(s, ShopApiActions.purchaseSuccess({ result: { itemId: 'a', coinBalance: 10, entry: { itemId: 'a', quantity: 1, isEquipped: false } } }));
    expect(s).toMatchObject({ busyId: null, confirmingId: null, inventory: [{ itemId: 'a', quantity: 1 }] });
  });

  it('comprar un consumible de nuevo reemplaza su fila en vez de duplicarla', () => {
    const s0 = loaded([item('f', { category: 'CONSUMABLE', maxStock: 3 })], [{ itemId: 'f', quantity: 1, isEquipped: false }]);
    const s = reduce(s0, ShopApiActions.purchaseSuccess({ result: { itemId: 'f', coinBalance: 0, entry: { itemId: 'f', quantity: 2, isEquipped: false } } }));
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

  describe('recompensas propias', () => {
    const mine = (id = 'c1'): ShopItem => item(id, { category: 'CUSTOM', scope: 'USER_CUSTOM', code: null, name: 'Tarde de cine', price: 150 });

    it('el formulario se abre y cierra; crear bloquea y al terminar agrega, selecciona y cierra', () => {
      let s = reduce(loaded([item('a')]), ShopPageActions.toggleCreateForm());
      expect(s.createFormOpen).toBe(true);
      s = reduce(s, ShopPageActions.createCustomReward({ title: 'Tarde de cine', price: 150 }));
      expect(s.busyId).toBe('new');
      s = reduce(s, ShopApiActions.customRewardCreated({ item: mine() }));
      expect(s).toMatchObject({ busyId: null, createFormOpen: false, category: 'CUSTOM', selectedId: 'c1' });
      expect(s.items.map((i) => i.id)).toEqual(['a', 'c1']);
    });

    it('canjear una propia no toca el inventario y deja un aviso con su nombre', () => {
      const s0 = loaded([mine()]);
      const s = reduce(s0, ShopApiActions.purchaseSuccess({ result: { itemId: 'c1', coinBalance: 50, entry: null } }));
      expect(s.inventory).toEqual([]);
      expect(s.notice).toContain('Tarde de cine');
      expect(reduce(s, ShopPageActions.dismissNotice()).notice).toBeNull();
    });

    it('comprar un artículo del sistema no deja aviso', () => {
      const s = reduce(loaded([item('a')]), ShopApiActions.purchaseSuccess({ result: { itemId: 'a', coinBalance: 1, entry: { itemId: 'a', quantity: 1, isEquipped: false } } }));
      expect(s.notice).toBeNull();
    });

    it('eliminar pide confirmar en línea y al terminar la quita de la lista', () => {
      let s = reduce(loaded([mine()]), ShopPageActions.askDelete({ itemId: 'c1' }));
      expect(s.confirmingDeleteId).toBe('c1');
      expect(reduce(s, ShopPageActions.cancelDelete()).confirmingDeleteId).toBeNull();
      s = reduce(reduce(s, ShopPageActions.confirmDelete({ itemId: 'c1' })), ShopApiActions.customRewardDeleted({ itemId: 'c1' }));
      expect(s).toMatchObject({ items: [], confirmingDeleteId: null, busyId: null });
    });

    it('los selectores separan las del sistema de las propias, y una propia nunca cuenta como paleta equipada', () => {
      const state = { shop: { ...initialShopState, items: [item('a'), mine()], inventory: [{ itemId: 'c1', quantity: 1, isEquipped: true }] } };
      expect(selectSystemShopItems(state).map((i) => i.id)).toEqual(['a']);
      expect(selectCustomRewards(state).map((i) => i.id)).toEqual(['c1']);
      expect(selectEquippedPalette(state)).toBeNull();
    });
  });

  it('la mochila junta artículos con su inventario y deja fuera lo que no se tiene', () => {
    const items = [item('f', { category: 'CONSUMABLE', maxStock: 3 }), item('p'), item('t', { category: 'TITLE' })];
    const inventory = [{ itemId: 'f', quantity: 2, isEquipped: false }, { itemId: 'p', quantity: 1, isEquipped: true }, { itemId: 'zzz', quantity: 1, isEquipped: false }, { itemId: 't', quantity: 0, isEquipped: false }];
    const pack = selectBackpack({ shop: { ...initialShopState, items, inventory } });
    expect(pack.map((e) => [e.item.id, e.quantity, e.equipped])).toEqual([['f', 2, false], ['p', 1, true]]);
  });
});
