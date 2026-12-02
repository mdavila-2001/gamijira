import { SPRITE_IDS, SPRITES, SpriteId } from './sprite-data';

export interface SpriteRect {
  x: number;
  y: number;
  fill: string;
}

/** Hash FNV-1a de 32 bits: estable entre sesiones y dispositivos, sin guardar nada. */
export const hashString = (value: string): number =>
  [...value].reduce((hash, char) => Math.imul(hash ^ char.charCodeAt(0), 16777619) >>> 0, 2166136261);

/** El mismo proyecto siempre recibe el mismo monstruo. */
export const spriteIdForProject = (projectId: string): SpriteId =>
  SPRITE_IDS[hashString(projectId) % SPRITE_IDS.length];

const cache = new Map<SpriteId, readonly SpriteRect[]>();

/** Espeja cada fila (se dibuja media cuadrícula) y devuelve un rect por píxel pintado. `.` es vacío. */
export const buildRects = (rows: readonly string[], palette: Readonly<Record<string, string>>): readonly SpriteRect[] =>
  rows.flatMap((row, y) =>
    [...(row + [...row].reverse().join(''))].flatMap((cell, x) =>
      cell === '.' ? [] : [{ x, y, fill: palette[cell] }]
    )
  );

/** Píxeles pintados del sprite (la mitad dibujada más su espejo), listos para un `<rect>` cada uno. */
export const spriteRects = (id: SpriteId): readonly SpriteRect[] => {
  const cached = cache.get(id);
  if (cached) {
    return cached;
  }
  const { rows, palette } = SPRITES[id];
  const rects = buildRects(rows, palette);
  cache.set(id, rects);
  return rects;
};
