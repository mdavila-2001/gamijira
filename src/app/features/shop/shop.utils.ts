import { ShopCategory, ShopItem } from '../../core/models/shop.model';

/** Estado de un artículo para el jugador: lo que ve en la lista y lo que permite el botón. */
export type ItemStatus = 'EQUIPPED' | 'OWNED' | 'FULL' | 'LOCKED' | 'NO_COINS' | 'AVAILABLE';

export interface ItemStatusInput {
  item: Pick<ShopItem, 'category' | 'price' | 'minLevel' | 'maxStock'>;
  quantity: number;
  equipped: boolean;
  coinBalance: number;
  level: number;
}

/** Misma decisión que toma el servidor (que sigue siendo quien manda): solo para pintar la interfaz. */
export const itemStatus = ({ item, quantity, equipped, coinBalance, level }: ItemStatusInput): ItemStatus => {
  if (item.category !== 'CONSUMABLE' && quantity > 0) return equipped ? 'EQUIPPED' : 'OWNED';
  if (quantity >= item.maxStock) return 'FULL';
  if (level < item.minLevel) return 'LOCKED';
  if (coinBalance < item.price) return 'NO_COINS';
  return 'AVAILABLE';
};

export const CATEGORY_LABELS: Readonly<Record<ShopCategory, string>> = {
  CONSUMABLE: 'Consumibles',
  PALETTE: 'Paletas',
  TITLE: 'Títulos',
};

export const STATUS_LABELS: Readonly<Record<ItemStatus, string>> = {
  EQUIPPED: 'Equipado',
  OWNED: 'Tuyo',
  FULL: 'Máximo',
  LOCKED: 'Bloqueado',
  NO_COINS: 'Faltan monedas',
  AVAILABLE: 'Disponible',
};
