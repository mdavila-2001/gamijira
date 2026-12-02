import { describe, expect, it } from 'vitest';
import { CompanionMood } from '../../../../core/models/companion.model';
import { KIBO_PALETTE, kiboRects, kiboRows, MOOD_LABELS } from './kibo.utils';

const MOODS: CompanionMood[] = ['CALM', 'HAPPY', 'FOCUSED', 'TIRED', 'RESTING'];

describe('kibo.utils', () => {
  it.each(MOODS)('%s: 16 filas de 8 columnas y solo colores definidos', (mood) => {
    const rows = kiboRows(mood);
    expect(rows).toHaveLength(16);
    for (const row of rows) {
      expect(row).toHaveLength(8);
      for (const cell of row) expect(cell === '.' || KIBO_PALETTE[cell] !== undefined).toBe(true);
    }
  });

  it('cada ánimo se ve distinto (la capa cambia ojos y boca)', () => {
    const drawings = new Set(MOODS.map((m) => kiboRows(m).join('|')));
    expect(drawings.size).toBe(MOODS.length);
  });

  it('el cuerpo no cambia entre ánimos: solo difieren filas de cara', () => {
    const calm = kiboRows('CALM');
    for (const mood of MOODS) {
      const other = kiboRows(mood);
      // fila 0-3 (orejas y borde) y 11-15 (vientre y base) son idénticas
      expect(other.slice(0, 3)).toEqual(calm.slice(0, 3));
      expect(other.slice(11)).toEqual(calm.slice(11));
    }
  });

  it('es simétrico y dentro de 16×16; memoiza', () => {
    for (const mood of MOODS) {
      const rects = kiboRects(mood);
      const keys = new Set(rects.map((r) => `${r.x},${r.y}`));
      for (const { x, y } of rects) {
        expect(x).toBeLessThan(16);
        expect(keys.has(`${15 - x},${y}`)).toBe(true);
      }
      expect(kiboRects(mood)).toBe(rects);
    }
  });

  it('todos los ánimos tienen etiqueta en español', () => {
    for (const mood of MOODS) expect(MOOD_LABELS[mood].length).toBeGreaterThan(3);
  });
});
