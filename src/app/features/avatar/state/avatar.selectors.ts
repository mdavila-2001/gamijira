import { createSelector } from '@ngrx/store';
import { selectEquippedAccessories, selectSelectedRow } from '../../shop/state/shop.feature';
import { isAvatarCategory } from '../../shop/shop.utils';
import { previewWith, resolveAvatarLoadout } from '../avatar.utils';
import { selectAvatarConfig } from './avatar.feature';

/** El avatar del jugador ahora mismo: su configuración base más lo que tiene equipado en la tienda. */
export const selectCurrentAvatarLoadout = createSelector(selectAvatarConfig, selectEquippedAccessories, (config, equipped) =>
  resolveAvatarLoadout(config, equipped)
);

/** Probador: el avatar actual con el accesorio elegido en la tienda puesto, sin comprarlo. */
export const selectPreviewAvatarLoadout = createSelector(selectCurrentAvatarLoadout, selectSelectedRow, (loadout, row) =>
  row && isAvatarCategory(row.item.category) ? previewWith(loadout, { category: row.item.category, effectKey: row.item.effectKey }) : loadout
);
