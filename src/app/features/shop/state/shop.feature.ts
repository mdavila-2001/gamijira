import { createFeature, createReducer, createSelector, on } from '@ngrx/store';
import { InventoryEntry, ShopCategory, ShopItem, ShopTab } from '../../../core/models/shop.model';
import { selectXpView } from '../../../core/state/gamification/gamification.selectors';
import { AuthActions } from '../../auth/state/auth.actions';
import { selectCoinBalance } from '../../economy/state/economy.feature';
import { ItemStatus, itemStatus, tabIncludes } from '../shop.utils';
import { ShopApiActions, ShopPageActions } from './shop.actions';

export interface ShopState {
  items: ShopItem[];
  inventory: InventoryEntry[];
  loaded: boolean;
  loading: boolean;
  error: string | null;
  category: ShopTab;
  selectedId: string | null;
  /** Artículo cuya compra espera confirmación en línea. */
  confirmingId: string | null;
  /** Artículo con una petición en vuelo: bloquea el doble clic. */
  busyId: string | null;
  /** Formulario de "Mis recompensas" desplegado. */
  createFormOpen: boolean;
  confirmingDeleteId: string | null;
  /** Mensaje de confirmación tras canjear (p. ej. «Canjeaste «Tarde de cine»»). */
  notice: string | null;
}

export const initialShopState: ShopState = {
  items: [],
  inventory: [],
  loaded: false,
  loading: false,
  error: null,
  category: 'CONSUMABLE',
  selectedId: null,
  confirmingId: null,
  busyId: null,
  createFormOpen: false,
  confirmingDeleteId: null,
  notice: null,
};

export const shopFeature = createFeature({
  name: 'shop',
  reducer: createReducer(
    initialShopState,
    on(ShopPageActions.enter, (state) => ({ ...state, loading: !state.loaded, error: null })),
    on(ShopApiActions.loadSuccess, (state, { snapshot }) => ({
      ...state,
      ...snapshot,
      loaded: true,
      loading: false,
      error: null,
    })),
    on(ShopApiActions.loadFailure, (state, { error }) => ({ ...state, loading: false, error })),
    on(ShopPageActions.selectCategory, (state, { category }) => ({
      ...state,
      category,
      selectedId: null,
      confirmingId: null,
      confirmingDeleteId: null,
      notice: null,
    })),
    on(ShopPageActions.selectItem, (state, { itemId }) => ({ ...state, selectedId: itemId, confirmingId: null, confirmingDeleteId: null })),
    on(ShopPageActions.askPurchase, (state, { itemId }) => ({ ...state, selectedId: itemId, confirmingId: itemId })),
    on(ShopPageActions.cancelPurchase, (state) => ({ ...state, confirmingId: null })),
    on(ShopPageActions.confirmPurchase, (state, { itemId }) => ({ ...state, busyId: itemId, error: null })),
    on(ShopPageActions.toggleEquip, (state, { itemId }) => ({ ...state, busyId: itemId, error: null })),
    on(ShopApiActions.purchaseSuccess, (state, { result }) => {
      const custom = state.items.find((i) => i.id === result.itemId && i.scope === 'USER_CUSTOM');
      return {
        ...state,
        busyId: null,
        confirmingId: null,
        // Una recompensa propia no entra al inventario: solo deja un aviso.
        inventory: result.entry
          ? [...state.inventory.filter((e) => e.itemId !== result.entry!.itemId), result.entry]
          : state.inventory,
        notice: custom ? `Canjeaste «${custom.name}». Disfrútala: eso lo cumples tú.` : state.notice,
      };
    }),
    on(ShopPageActions.toggleCreateForm, (state) => ({ ...state, createFormOpen: !state.createFormOpen, error: null })),
    on(ShopPageActions.createCustomReward, (state) => ({ ...state, busyId: 'new', error: null })),
    on(ShopApiActions.customRewardCreated, (state, { item }) => ({
      ...state,
      busyId: null,
      createFormOpen: false,
      items: [...state.items, item],
      category: 'CUSTOM' as const,
      selectedId: item.id,
    })),
    on(ShopPageActions.askDelete, (state, { itemId }) => ({ ...state, confirmingDeleteId: itemId, confirmingId: null })),
    on(ShopPageActions.cancelDelete, (state) => ({ ...state, confirmingDeleteId: null })),
    on(ShopPageActions.confirmDelete, (state, { itemId }) => ({ ...state, busyId: itemId })),
    on(ShopApiActions.customRewardDeleted, (state, { itemId }) => ({
      ...state,
      busyId: null,
      confirmingDeleteId: null,
      selectedId: state.selectedId === itemId ? null : state.selectedId,
      items: state.items.filter((i) => i.id !== itemId),
    })),
    on(ShopPageActions.dismissNotice, (state) => ({ ...state, notice: null })),
    on(ShopApiActions.equipSuccess, (state, { inventory }) => ({ ...state, busyId: null, inventory })),
    on(ShopApiActions.actionFailure, (state, { error }) => ({ ...state, busyId: null, confirmingId: null, confirmingDeleteId: null, error })),
    on(ShopPageActions.dismissError, (state) => ({ ...state, error: null })),
    on(AuthActions.logout, () => initialShopState)
  ),
  extraSelectors: ({ selectItems, selectInventory, selectCategory, selectSelectedId }) => {
    const selectEquippedItem = (category: ShopCategory) =>
      createSelector(selectItems, selectInventory, (items, inventory) =>
        items.find((i) => i.scope === 'SYSTEM' && i.category === category && inventory.some((e) => e.itemId === i.id && e.isEquipped)) ?? null
      );
    const selectSystemShopItems = createSelector(selectItems, (items) => items.filter((i) => i.scope === 'SYSTEM'));
    const selectCustomRewards = createSelector(selectItems, (items) => items.filter((i) => i.scope === 'USER_CUSTOM'));
    /** Accesorios del avatar equipados (cabeza, visor, marco): lo que dibuja el avatar encima de su configuración base. */
    const selectEquippedAccessories = createSelector(selectItems, selectInventory, (items, inventory) =>
      items
        .filter((i) => i.scope === 'SYSTEM' && ['HEADGEAR', 'EYEWEAR', 'FRAME'].includes(i.category) && inventory.some((e) => e.itemId === i.id && e.isEquipped))
        .map((i) => ({ category: i.category, effectKey: i.effectKey }))
    );
    const selectEquippedPalette = createSelector(selectEquippedItem('PALETTE'), (item) => item?.effectKey ?? null);
    const selectEquippedTitle = createSelector(selectEquippedItem('TITLE'), (item) => item?.name ?? null);

    const selectRows = createSelector(
      selectItems,
      selectInventory,
      selectCategory,
      selectCoinBalance,
      selectXpView,
      (items, inventory, category, coinBalance, xp) =>
        items
          .filter((item) => tabIncludes(category, item.category))
          .map((item) => {
            const entry = inventory.find((e) => e.itemId === item.id);
            const quantity = entry?.quantity ?? 0;
            const status: ItemStatus = itemStatus({
              item,
              quantity,
              equipped: entry?.isEquipped ?? false,
              coinBalance,
              level: xp?.level ?? 1,
            });
            return { item, quantity, status };
          })
    );
    const selectSelectedRow = createSelector(selectRows, selectSelectedId, (rows, id) =>
      rows.find((r) => r.item.id === id) ?? rows[0] ?? null
    );
    /** Lo que el jugador tiene: consumibles con cantidad y cosméticos, con su estado de equipado. */
    const selectBackpack = createSelector(selectItems, selectInventory, (items, inventory) =>
      inventory.flatMap((e) => {
        const item = items.find((i) => i.id === e.itemId);
        return item && e.quantity > 0 ? [{ item, quantity: e.quantity, equipped: e.isEquipped }] : [];
      })
    );
    return { selectEquippedAccessories, selectBackpack, selectSystemShopItems, selectCustomRewards, selectEquippedPalette, selectEquippedTitle, selectRows, selectSelectedRow };
  },
});

export const {
  selectItems: selectShopItems,
  selectInventory,
  selectLoading: selectShopLoading,
  selectLoaded: selectShopLoaded,
  selectError: selectShopError,
  selectCategory: selectShopCategory,
  selectConfirmingId,
  selectConfirmingDeleteId,
  selectCreateFormOpen,
  selectNotice,
  selectBusyId,
  selectSystemShopItems,
  selectCustomRewards,
  selectBackpack,
  selectEquippedAccessories,
  selectEquippedPalette,
  selectEquippedTitle,
  selectRows: selectShopRows,
  selectSelectedRow,
} = shopFeature;
