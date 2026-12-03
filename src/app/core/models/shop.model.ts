export type ShopCategory = 'CONSUMABLE' | 'PALETTE' | 'TITLE' | 'CUSTOM' | 'HEADGEAR' | 'EYEWEAR' | 'FRAME';
/** Las pestañas de la tienda: `AVATAR` junta cabeza, visor y marco. */
export type ShopTab = 'CONSUMABLE' | 'PALETTE' | 'AVATAR' | 'TITLE' | 'CUSTOM';
export type ShopScope = 'SYSTEM' | 'USER_CUSTOM';

export interface ShopItem {
  id: string;
  /** Los artículos del sistema tienen código; las recompensas propias no. */
  code: string | null;
  name: string;
  description: string;
  category: ShopCategory;
  price: number;
  minLevel: number;
  maxStock: number;
  /** Nombre de la paleta (`data-palette`) o código del consumible. */
  effectKey: string;
  scope: ShopScope;
}

export interface InventoryEntry {
  itemId: string;
  quantity: number;
  isEquipped: boolean;
}

export interface ShopSnapshot {
  items: ShopItem[];
  inventory: InventoryEntry[];
}

export interface PurchaseResult {
  itemId: string;
  coinBalance: number;
  /** `null` al canjear una recompensa propia: no se acumula en el inventario. */
  entry: InventoryEntry | null;
}
