import { createFeature, createReducer, createSelector, on } from '@ngrx/store';
import { InventoryEntry, ShopCategory, ShopItem } from '../../../core/models/shop.model';
import { selectXpView } from '../../../core/state/gamification/gamification.selectors';
import { AuthActions } from '../../auth/state/auth.actions';
import { selectCoinBalance } from '../../economy/state/economy.feature';
import { ItemStatus, itemStatus } from '../shop.utils';
import { ShopApiActions, ShopPageActions } from './shop.actions';

export interface ShopState {
  items: ShopItem[];
  inventory: InventoryEntry[];
  loaded: boolean;
  loading: boolean;
  error: string | null;
  category: ShopCategory;
  selectedId: string | null;
  /** Artículo cuya compra espera confirmación en línea. */
  confirmingId: string | null;
  /** Artículo con una petición en vuelo: bloquea el doble clic. */
  busyId: string | null;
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
    })),
    on(ShopPageActions.selectItem, (state, { itemId }) => ({ ...state, selectedId: itemId, confirmingId: null })),
    on(ShopPageActions.askPurchase, (state, { itemId }) => ({ ...state, selectedId: itemId, confirmingId: itemId })),
    on(ShopPageActions.cancelPurchase, (state) => ({ ...state, confirmingId: null })),
    on(ShopPageActions.confirmPurchase, (state, { itemId }) => ({ ...state, busyId: itemId, error: null })),
    on(ShopPageActions.toggleEquip, (state, { itemId }) => ({ ...state, busyId: itemId, error: null })),
    on(ShopApiActions.purchaseSuccess, (state, { result }) => ({
      ...state,
      busyId: null,
      confirmingId: null,
      inventory: [...state.inventory.filter((e) => e.itemId !== result.entry.itemId), result.entry],
    })),
    on(ShopApiActions.equipSuccess, (state, { inventory }) => ({ ...state, busyId: null, inventory })),
    on(ShopApiActions.actionFailure, (state, { error }) => ({ ...state, busyId: null, confirmingId: null, error })),
    on(ShopPageActions.dismissError, (state) => ({ ...state, error: null })),
    on(AuthActions.logout, () => initialShopState)
  ),
  extraSelectors: ({ selectItems, selectInventory, selectCategory, selectSelectedId }) => {
    const selectEquippedItem = (category: ShopCategory) =>
      createSelector(selectItems, selectInventory, (items, inventory) =>
        items.find((i) => i.category === category && inventory.some((e) => e.itemId === i.id && e.isEquipped)) ?? null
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
          .filter((item) => item.category === category)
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
    return { selectEquippedPalette, selectEquippedTitle, selectRows, selectSelectedRow };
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
  selectBusyId,
  selectEquippedPalette,
  selectEquippedTitle,
  selectRows: selectShopRows,
  selectSelectedRow,
} = shopFeature;
