import { describe, expect, it } from 'vitest';
import { itemStatus } from './shop.utils';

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
