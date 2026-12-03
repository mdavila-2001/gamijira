import { describe, expect, it } from 'vitest';
import { isAvatarCategory, itemStatus, tabIncludes, validateCustomReward } from './shop.utils';

describe('itemStatus', () => {
  const palette = { category: 'PALETTE' as const, price: 200, minLevel: 2, maxStock: 1 };
  const freeze = { category: 'CONSUMABLE' as const, price: 80, minLevel: 1, maxStock: 3 };
  const base = { quantity: 0, equipped: false, coinBalance: 500, level: 3 };

  it('disponible con saldo y nivel', () => {
    expect(itemStatus({ item: palette, ...base })).toBe('AVAILABLE');
  });
  it('bloqueado por nivel antes que por saldo', () => {
    expect(itemStatus({ item: palette, ...base, level: 1, coinBalance: 0 })).toBe('LOCKED');
  });
  it('sin monedas', () => {
    expect(itemStatus({ item: palette, ...base, coinBalance: 199 })).toBe('NO_COINS');
    expect(itemStatus({ item: palette, ...base, coinBalance: 200 })).toBe('AVAILABLE');
  });
  it('un cosmético ya comprado está tuyo o equipado', () => {
    expect(itemStatus({ item: palette, ...base, quantity: 1 })).toBe('OWNED');
    expect(itemStatus({ item: palette, ...base, quantity: 1, equipped: true })).toBe('EQUIPPED');
  });
  it('un consumible se sigue pudiendo comprar hasta su tope', () => {
    expect(itemStatus({ item: freeze, ...base, quantity: 2 })).toBe('AVAILABLE');
    expect(itemStatus({ item: freeze, ...base, quantity: 3 })).toBe('FULL');
  });
});

describe('itemStatus con recompensas propias', () => {
  const custom = { category: 'CUSTOM' as const, price: 150, minLevel: 1, maxStock: 1 };
  it('siempre disponible con saldo, aunque ya se haya canjeado antes', () => {
    expect(itemStatus({ item: custom, quantity: 7, equipped: false, coinBalance: 150, level: 1 })).toBe('AVAILABLE');
  });
  it('sin saldo muestra que faltan monedas', () => {
    expect(itemStatus({ item: custom, quantity: 0, equipped: false, coinBalance: 149, level: 1 })).toBe('NO_COINS');
  });
});

describe('validateCustomReward', () => {
  it('válida: devuelve null', () => {
    expect(validateCustomReward({ title: 'Tarde de cine', price: 150 })).toBeNull();
  });
  it('rechaza título corto o largo (recortado) y precio fuera de rango, decimal o vacío', () => {
    expect(validateCustomReward({ title: ' ab ', price: 150 })).toContain('entre 3 y 80');
    expect(validateCustomReward({ title: 'x'.repeat(81), price: 150 })).toContain('entre 3 y 80');
    expect(validateCustomReward({ title: 'Cine', price: 19 })).toContain('entre 20 y 5000');
    expect(validateCustomReward({ title: 'Cine', price: 5001 })).toContain('entre 20 y 5000');
    expect(validateCustomReward({ title: 'Cine', price: 20.5 })).toContain('entre 20 y 5000');
    expect(validateCustomReward({ title: 'Cine', price: null })).toContain('entre 20 y 5000');
  });
  it('los bordes exactos pasan', () => {
    expect(validateCustomReward({ title: 'abc', price: 20 })).toBeNull();
    expect(validateCustomReward({ title: 'x'.repeat(80), price: 5000 })).toBeNull();
  });
});

describe('pestañas de la tienda', () => {
  it('la pestaña Avatar agrupa cabeza, visor y marco', () => {
    for (const c of ['HEADGEAR', 'EYEWEAR', 'FRAME'] as const) {
      expect(isAvatarCategory(c)).toBe(true);
      expect(tabIncludes('AVATAR', c)).toBe(true);
    }
  });
  it('las demás categorías no son de avatar y las pestañas simples coinciden con su categoría', () => {
    expect(isAvatarCategory('PALETTE')).toBe(false);
    expect(tabIncludes('AVATAR', 'PALETTE')).toBe(false);
    expect(tabIncludes('PALETTE', 'PALETTE')).toBe(true);
    expect(tabIncludes('PALETTE', 'HEADGEAR')).toBe(false);
    expect(tabIncludes('CUSTOM', 'CUSTOM')).toBe(true);
  });
  it('un accesorio se compra como un cosmético: único y con nivel y saldo', () => {
    const hat = { category: 'HEADGEAR' as const, price: 180, minLevel: 2, maxStock: 1 };
    const base = { quantity: 0, equipped: false, coinBalance: 500, level: 2 };
    expect(itemStatus({ item: hat, ...base })).toBe('AVAILABLE');
    expect(itemStatus({ item: hat, ...base, level: 1 })).toBe('LOCKED');
    expect(itemStatus({ item: hat, ...base, quantity: 1 })).toBe('OWNED');
    expect(itemStatus({ item: hat, ...base, quantity: 1, equipped: true })).toBe('EQUIPPED');
  });
});
