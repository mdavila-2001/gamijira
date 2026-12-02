import { CompanionMood } from '../../../../core/models/companion.model';
import { buildRects, SpriteRect } from '../boss-sprite/sprite.utils';

/** Kibo, 16x16 (media cuadrícula espejada). Los ojos y la boca se superponen según el ánimo. */
const BASE_ROWS: readonly string[] = [
  '........',
  '.o......',
  '.oo.....',
  '.obooooo',
  '.obbbbbb',
  '..obbbbb',
  '..obbbbb',
  '..obbbbb',
  '..obbbbb',
  '..obbbbb',
  '..obbbbb',
  '..obblll',
  '...obbll',
  '...obbbb',
  '....oooo',
  '........',
];

export const KIBO_PALETTE: Readonly<Record<string, string>> = {
  o: '#2a1d3b',
  b: '#9a7ad8',
  l: '#c4a8f0',
  d: '#6b4fae',
  k: '#14110d',
  a: '#e11d48',
};

/** Capa de ánimo: `'fila,columna'` → clave de color, sobre la media cuadrícula. */
const MOOD_LAYERS: Readonly<Record<CompanionMood, Readonly<Record<string, string>>>> = {
  CALM: { '6,4': 'k', '7,4': 'k', '9,6': 'k', '9,7': 'k' },
  HAPPY: { '6,4': 'k', '7,3': 'k', '7,5': 'k', '8,3': 'a', '9,5': 'k', '10,6': 'k', '10,7': 'k' },
  FOCUSED: {
    '4,2': 'a', '4,3': 'a', '4,4': 'a', '4,5': 'a', '4,6': 'a', '4,7': 'a',
    '6,3': 'd', '6,4': 'd', '6,5': 'd', '7,3': 'k', '7,4': 'k', '7,5': 'k', '9,6': 'k', '9,7': 'k',
  },
  TIRED: { '6,3': 'd', '6,4': 'd', '6,5': 'd', '7,3': 'k', '7,4': 'k', '9,6': 'k', '9,7': 'k', '10,5': 'k' },
  RESTING: { '7,3': 'k', '7,4': 'k', '7,5': 'k', '9,7': 'k' },
};

export const MOOD_LABELS: Readonly<Record<CompanionMood, string>> = {
  CALM: 'tranquilo',
  HAPPY: 'contento',
  FOCUSED: 'concentrado',
  TIRED: 'cansado',
  RESTING: 'descansando',
};

/** Filas del Kibo para un ánimo: la base con su capa aplicada encima. */
export const kiboRows = (mood: CompanionMood): readonly string[] => {
  const layer = MOOD_LAYERS[mood];
  return BASE_ROWS.map((row, y) =>
    [...row].map((cell, x) => layer[`${y},${x}`] ?? cell).join('')
  );
};

const cache = new Map<CompanionMood, readonly SpriteRect[]>();

export const kiboRects = (mood: CompanionMood): readonly SpriteRect[] => {
  const cached = cache.get(mood);
  if (cached) return cached;
  const rects = buildRects(kiboRows(mood), KIBO_PALETTE);
  cache.set(mood, rects);
  return rects;
};
