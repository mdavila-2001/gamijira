import { AccessoryCategoryLike, AvatarConfig, AvatarLoadout } from './avatar.types';

const SLOT: Readonly<Record<AccessoryCategoryLike, 'headgear' | 'eyewear' | 'frame'>> = {
  HEADGEAR: 'headgear',
  EYEWEAR: 'eyewear',
  FRAME: 'frame',
};

export interface EquippedAccessory {
  category: string;
  effectKey: string;
}

/**
 * Mismo criterio que el servidor: la configuración base más los accesorios equipados, uno por ranura (gana el
 * primero) y sin tomar nunca nada que no sea un accesorio. Solo para dibujar al instante, sin esperar a la red.
 */
export const resolveAvatarLoadout = (config: AvatarConfig, equipped: readonly EquippedAccessory[]): AvatarLoadout => {
  const slots: Record<'headgear' | 'eyewear' | 'frame', string | null> = { headgear: null, eyewear: null, frame: null };
  for (const item of equipped) {
    const slot = SLOT[item.category as AccessoryCategoryLike];
    if (slot && slots[slot] === null) slots[slot] = item.effectKey;
  }
  return { ...config, ...slots };
};

/** Prueba un accesorio sin comprarlo: lo coloca en su ranura por encima de lo equipado. */
export const previewWith = (loadout: AvatarLoadout, item: EquippedAccessory | null): AvatarLoadout => {
  const slot = item ? SLOT[item.category as AccessoryCategoryLike] : undefined;
  return slot && item ? { ...loadout, [slot]: item.effectKey } : loadout;
};
