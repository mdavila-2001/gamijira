import { describe, expect, it } from 'vitest';
import { DEFAULT_AVATAR_CONFIG } from '../../core/models/avatar.model';
import { previewWith, resolveAvatarLoadout } from './avatar.utils';

describe('resolveAvatarLoadout (cliente, mismo criterio que el servidor)', () => {
  it('sin accesorios equipados no hay accesorios', () => {
    expect(resolveAvatarLoadout(DEFAULT_AVATAR_CONFIG, [])).toEqual({ ...DEFAULT_AVATAR_CONFIG, headgear: null, eyewear: null, frame: null });
  });
  it('cada accesorio va en su ranura y gana el primero de una misma ranura', () => {
    const l = resolveAvatarLoadout(DEFAULT_AVATAR_CONFIG, [
      { category: 'HEADGEAR', effectKey: 'crown' },
      { category: 'HEADGEAR', effectKey: 'wizard' },
      { category: 'EYEWEAR', effectKey: 'amber' },
      { category: 'FRAME', effectKey: 'gold' },
    ]);
    expect(l).toMatchObject({ headgear: 'crown', eyewear: 'amber', frame: 'gold' });
  });
  it('ignora todo lo que no sea accesorio', () => {
    const l = resolveAvatarLoadout(DEFAULT_AVATAR_CONFIG, [{ category: 'PALETTE', effectKey: 'arcane' }, { category: 'TITLE', effectKey: 'title' }]);
    expect(l).toEqual({ ...DEFAULT_AVATAR_CONFIG, headgear: null, eyewear: null, frame: null });
  });
});

describe('previewWith (probador)', () => {
  const base = resolveAvatarLoadout(DEFAULT_AVATAR_CONFIG, [{ category: 'HEADGEAR', effectKey: 'wizard' }]);
  it('coloca el accesorio probado por encima del equipado de su misma ranura', () => {
    expect(previewWith(base, { category: 'HEADGEAR', effectKey: 'crown' }).headgear).toBe('crown');
    expect(previewWith(base, { category: 'FRAME', effectKey: 'gold' })).toMatchObject({ headgear: 'wizard', frame: 'gold' });
  });
  it('no cambia nada si no hay artículo o no es un accesorio', () => {
    expect(previewWith(base, null)).toBe(base);
    expect(previewWith(base, { category: 'PALETTE', effectKey: 'arcane' })).toBe(base);
  });
  it('no modifica el original (es una función pura)', () => {
    previewWith(base, { category: 'EYEWEAR', effectKey: 'tactical' });
    expect(base.eyewear).toBeNull();
  });
});
