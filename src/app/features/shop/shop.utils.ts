import { ShopCategory, ShopItem, ShopTab } from '../../core/models/shop.model';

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
  // Una recompensa propia se canjea cuantas veces se quiera: solo importa el saldo.
  if (item.category === 'CUSTOM') return coinBalance < item.price ? 'NO_COINS' : 'AVAILABLE';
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
  CUSTOM: 'Mis recompensas',
  HEADGEAR: 'Cabeza',
  EYEWEAR: 'Visor',
  FRAME: 'Marco',
};

export const TAB_LABELS: Readonly<Record<ShopTab, string>> = {
  CONSUMABLE: 'Consumibles',
  PALETTE: 'Paletas',
  AVATAR: 'Avatar',
  TITLE: 'Títulos',
  CUSTOM: 'Mis recompensas',
};

const AVATAR_CATEGORIES: readonly ShopCategory[] = ['HEADGEAR', 'EYEWEAR', 'FRAME'];

export const isAvatarCategory = (category: ShopCategory): boolean => AVATAR_CATEGORIES.includes(category);

/** ¿Este artículo se muestra en esta pestaña? La pestaña Avatar agrupa cabeza, visor y marco. */
export const tabIncludes = (tab: ShopTab, category: ShopCategory): boolean =>
  tab === 'AVATAR' ? isAvatarCategory(category) : tab === category;

export const STATUS_LABELS: Readonly<Record<ItemStatus, string>> = {
  EQUIPPED: 'Equipado',
  OWNED: 'Tuyo',
  FULL: 'Máximo',
  LOCKED: 'Bloqueado',
  NO_COINS: 'Faltan monedas',
  AVAILABLE: 'Disponible',
};

export const CUSTOM_TITLE_MIN = 3;
export const CUSTOM_TITLE_MAX = 80;
export const CUSTOM_PRICE_MIN = 20;
export const CUSTOM_PRICE_MAX = 5000;

export interface CustomRewardDraft {
  title: string;
  price: number | null;
}

/** Mismas reglas que el servidor (que sigue siendo quien manda): devuelve el motivo para mostrarlo, o null si es válida. */
export const validateCustomReward = ({ title, price }: CustomRewardDraft): string | null => {
  const clean = title.trim();
  if (clean.length < CUSTOM_TITLE_MIN || clean.length > CUSTOM_TITLE_MAX) {
    return `El nombre debe tener entre ${CUSTOM_TITLE_MIN} y ${CUSTOM_TITLE_MAX} caracteres.`;
  }
  if (price === null || !Number.isInteger(price) || price < CUSTOM_PRICE_MIN || price > CUSTOM_PRICE_MAX) {
    return `El precio debe ser un número entero entre ${CUSTOM_PRICE_MIN} y ${CUSTOM_PRICE_MAX} monedas.`;
  }
  return null;
};
