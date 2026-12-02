import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { InventoryEntry, PurchaseResult, ShopCategory, ShopSnapshot } from '../../../core/models/shop.model';

export const ShopPageActions = createActionGroup({
  source: 'Shop Page',
  events: {
    Enter: emptyProps(),
    'Select Category': props<{ category: ShopCategory }>(),
    'Select Item': props<{ itemId: string }>(),
    /** Primer clic de "Comprar": pide confirmar en línea. */
    'Ask Purchase': props<{ itemId: string }>(),
    'Cancel Purchase': emptyProps(),
    'Confirm Purchase': props<{ itemId: string }>(),
    'Toggle Equip': props<{ itemId: string; equipped: boolean }>(),
    'Dismiss Error': emptyProps(),
  },
});

export const ShopApiActions = createActionGroup({
  source: 'Shop API',
  events: {
    'Load Success': props<{ snapshot: ShopSnapshot }>(),
    'Load Failure': props<{ error: string }>(),
    'Purchase Success': props<{ result: PurchaseResult }>(),
    'Equip Success': props<{ inventory: InventoryEntry[] }>(),
    'Action Failure': props<{ error: string }>(),
  },
});
