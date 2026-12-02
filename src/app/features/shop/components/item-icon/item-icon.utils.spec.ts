import { describe, expect, it } from 'vitest';
import { ICON_DEFS_FOR_TESTS, itemIconRects } from './item-icon.utils';

describe('item-icon.utils', () => {
  it('todos los íconos son 16 filas de 8 columnas con colores definidos', () => {
    for (const { rows, palette } of ICON_DEFS_FOR_TESTS) {
      expect(rows).toHaveLength(16);
      for (const row of rows) {
        expect(row).toHaveLength(8);
        for (const cell of row) expect(cell === '.' || palette[cell] !== undefined).toBe(true);
      }
    }
  });
  it('cada tipo de artículo tiene su propio dibujo', () => {
    const drawings = [
      itemIconRects('CONSUMABLE', 'streak_freeze'),
      itemIconRects('CONSUMABLE', 'rest_day'),
      itemIconRects('TITLE', 'title'),
      itemIconRects('CUSTOM', 'custom'),
      itemIconRects('PALETTE', 'arcane'),
    ].map((r) => JSON.stringify(r));
    expect(new Set(drawings).size).toBe(5);
  });
  it('cada paleta pinta su propio color de acento', () => {
    const fill = (k: string) => itemIconRects('PALETTE', k).find((r) => r.fill !== '#09090d' && r.fill !== '#f4f4f5')?.fill;
    expect(new Set(['arcane', 'cyber', 'gold', 'emerald'].map(fill)).size).toBe(4);
  });
  it('memoiza y es simétrico', () => {
    const rects = itemIconRects('CUSTOM', 'custom');
    expect(itemIconRects('CUSTOM', 'custom')).toBe(rects);
    const keys = new Set(rects.map((r) => `${r.x},${r.y}`));
    for (const { x, y } of rects) expect(keys.has(`${15 - x},${y}`)).toBe(true);
  });
});
