export type ShopCategory = 'CONSUMABLE' | 'PALETTE' | 'TITLE';

export interface ShopItem {
  id: string;
  code: string;
  name: string;
  description: string;
  category: ShopCategory;
  price: number;
  minLevel: number;
  maxStock: number;
  /** Nombre de la paleta (`data-palette`) o código del consumible. */
  effectKey: string;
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
  coinBalance: number;
  entry: InventoryEntry;
}
