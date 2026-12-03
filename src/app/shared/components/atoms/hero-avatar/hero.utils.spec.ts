import { describe, expect, it } from 'vitest';
import { AvatarLoadout, DEFAULT_AVATAR_CONFIG } from '../../../../core/models/avatar.model';
import { ACCENT_COLORS, heroRects, HAIR_COLOR_VALUES, SKIN_COLORS } from './hero.utils';

const base: AvatarLoadout = { ...DEFAULT_AVATAR_CONFIG, headgear: null, eyewear: null, frame: null };
const fills = (l: AvatarLoadout) => new Set(heroRects(l).map((r) => r.fill));
const at = (l: AvatarLoadout, x: number, y: number) => heroRects(l).filter((r) => r.x === x && r.y === y).map((r) => r.fill).at(-1);

describe('heroRects', () => {
  it('todo cae dentro de 16×16 y es simétrico', () => {
    const l = { ...base, hairStyle: 'h3' as const, headgear: 'wizard', eyewear: 'tactical', frame: 'gold' };
    const rects = heroRects(l);
    const keys = new Set(rects.map((r) => `${r.x},${r.y}`));
    for (const { x, y } of rects) {
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThan(16);
      expect(keys.has(`${15 - x},${y}`)).toBe(true);
    }
  });
  it('la piel, el cabello y el acento usan los colores de sus claves', () => {
    const f = fills({ ...base, skinTone: 's4', hairColor: 'c3', accentKey: 'cyber' });
    expect(f.has(SKIN_COLORS['s4'])).toBe(true);
    expect(f.has(HAIR_COLOR_VALUES['c3'])).toBe(true);
    expect(f.has(ACCENT_COLORS['cyber'])).toBe(true);
    expect(f.has(SKIN_COLORS['s1'])).toBe(false);
  });
  it('sin cabello (h0) no se pinta ningún píxel del color del cabello', () => {
    expect(fills({ ...base, hairStyle: 'h0' }).has(HAIR_COLOR_VALUES['c1'])).toBe(false);
    expect(fills({ ...base, hairStyle: 'h1' }).has(HAIR_COLOR_VALUES['c1'])).toBe(true);
  });
  it('cada estilo de cabello dibuja distinto', () => {
    const drawings = (['h0', 'h1', 'h2', 'h3'] as const).map((hairStyle) => JSON.stringify(heroRects({ ...base, hairStyle })));
    expect(new Set(drawings).size).toBe(4);
  });
  it('los accesorios agregan su capa solo si están equipados', () => {
    const count = (l: AvatarLoadout) => heroRects(l).length;
    expect(count({ ...base, headgear: 'wizard' })).toBeGreaterThan(count(base));
    expect(count({ ...base, eyewear: 'amber' })).toBeGreaterThan(count(base));
    expect(count({ ...base, frame: 'crimson' })).toBeGreaterThan(count(base));
  });
  it('el marco queda en el borde y el visor sobre los ojos (más arriba en el orden de dibujo)', () => {
    expect(at({ ...base, frame: 'gold' }, 0, 0)).toBe('#f59e0b');
    expect(at({ ...base, eyewear: 'tactical' }, 5, 6)).toBe('#22d3ee');
    expect(at(base, 5, 6)).toBe('#14110d'); // sin visor se ve el ojo
  });
  it('una clave desconocida cae a valores por defecto y no rompe el dibujo', () => {
    const odd = { ...base, skinTone: 'zz', hairStyle: 'zz', accentKey: 'zz', headgear: 'inexistente' } as unknown as AvatarLoadout;
    expect(heroRects(odd).length).toBeGreaterThan(40);
  });
  it('memoiza por combinación', () => {
    expect(heroRects(base)).toBe(heroRects({ ...base }));
  });
});
