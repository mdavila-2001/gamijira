import { describe, expect, it } from 'vitest';
import { SPRITE_IDS, SPRITES } from './sprite-data';
import { hashString, spriteIdForProject, spriteRects } from './sprite.utils';

describe('sprite.utils', () => {
  it('el mismo proyecto siempre recibe el mismo monstruo', () => {
    const id = '3f8da260-e8f2-4fb5-a3b6-a7c3756b963f';
    expect(spriteIdForProject(id)).toBe(spriteIdForProject(id));
    expect(hashString(id)).toBe(hashString(id));
  });

  it('reparte los proyectos entre todos los monstruos', () => {
    const used = new Set(Array.from({ length: 300 }, (_, i) => spriteIdForProject(`proyecto-${i}`)));
    expect(used.size).toBe(SPRITE_IDS.length);
  });

  it('el id siempre cae dentro del catálogo', () => {
    for (const id of ['', 'a', 'x'.repeat(500)]) {
      expect(SPRITE_IDS).toContain(spriteIdForProject(id));
    }
  });

  it.each(SPRITE_IDS)('%s: 16 filas de 8 columnas y solo colores definidos', (id) => {
    const { rows, palette } = SPRITES[id];
    expect(rows).toHaveLength(16);
    for (const row of rows) {
      expect(row).toHaveLength(8);
      for (const cell of row) {
        expect(cell === '.' || palette[cell] !== undefined).toBe(true);
      }
    }
  });

  it('dibuja la mitad y su espejo: simétrico y dentro de 16×16', () => {
    for (const id of SPRITE_IDS) {
      const rects = spriteRects(id);
      const keys = new Set(rects.map((r) => `${r.x},${r.y}`));
      expect(rects.length).toBeGreaterThan(40);
      for (const { x, y } of rects) {
        expect(x).toBeGreaterThanOrEqual(0);
        expect(x).toBeLessThan(16);
        expect(keys.has(`${15 - x},${y}`)).toBe(true);
      }
    }
  });

  it('memoiza: devuelve el mismo arreglo en cada llamada', () => {
    expect(spriteRects('slime')).toBe(spriteRects('slime'));
  });
});
