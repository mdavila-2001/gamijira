import { AvatarLoadout } from '../../../../core/models/avatar.model';
import { buildRects, SpriteRect } from '../boss-sprite/sprite.utils';

/**
 * Avatar 16x16 por capas planas (media cuadrícula de 8 columnas, espejada). Orden de dibujo:
 * cuerpo → cabeza → cabello → visor → sombrero → marco. Cada capa solo pinta lo suyo.
 */
const blank = (): string[] => Array.from({ length: 16 }, () => '........');
const layer = (rows: Record<number, string>): readonly string[] => {
  const out = blank();
  for (const [y, row] of Object.entries(rows)) out[Number(y)] = row;
  return out;
};

const BODY = layer({ 12: '......ss', 13: '....aaaa', 14: '..aaaaaa', 15: '.aaaaaaa' });
const HEAD = layer({ 3: '....ssss', 4: '...sssss', 5: '...sssss', 6: '...sskss', 7: '...sskss', 8: '...sssss', 9: '...sssss', 10: '....ssmm', 11: '.....sss' });

const HAIR: Readonly<Record<string, readonly string[]>> = {
  h0: blank(),
  h1: layer({ 2: '....hhhh', 3: '...hhhhh', 4: '...hhsss', 5: '...h....' }),
  h2: layer({ 2: '....hhhh', 3: '...hhhhh', 4: '...hhsss', 5: '..hh....', 6: '..hh....', 7: '..hh....', 8: '..hh....', 9: '..hh....', 10: '..hh....', 11: '..h.....' }),
  h3: layer({ 1: '....h..h', 2: '....hhhh', 3: '...hhhhh', 4: '...hhsss', 5: '...h....' }),
};

const EYEWEAR_LAYER = layer({ 6: '..vwvvvv', 7: '..vvvvvv' });
const HEADGEAR: Readonly<Record<string, readonly string[]>> = {
  wizard: layer({ 0: '.......p', 1: '......pp', 2: '.....ppp', 3: '..pppppp' }),
  crown: layer({ 2: '...y.y.y', 3: '...yyyyy' }),
};
const FRAME_LAYER = layer({ 0: 'ffffffff', 1: 'f.......', 2: 'f.......', 3: 'f.......', 4: 'f.......', 5: 'f.......', 6: 'f.......', 7: 'f.......', 8: 'f.......', 9: 'f.......', 10: 'f.......', 11: 'f.......', 12: 'f.......', 13: 'f.......', 14: 'f.......', 15: 'ffffffff' });

export const SKIN_COLORS: Readonly<Record<string, string>> = { s1: '#f8d9c0', s2: '#e6b998', s3: '#b9835f', s4: '#7a4b32' };
export const HAIR_COLOR_VALUES: Readonly<Record<string, string>> = { c1: '#2a2230', c2: '#7b4a2e', c3: '#e0b34a', c4: '#c1c8d4' };
export const ACCENT_COLORS: Readonly<Record<string, string>> = { crimson: '#e11d48', arcane: '#9333ea', cyber: '#22d3ee', success: '#10b981', gold: '#f59e0b' };
const EYEWEAR_COLORS: Readonly<Record<string, string>> = { tactical: '#22d3ee', amber: '#f59e0b' };
const FRAME_COLORS: Readonly<Record<string, string>> = { crimson: '#e11d48', gold: '#f59e0b' };

const cache = new Map<string, readonly SpriteRect[]>();

/** Rectángulos (en orden de dibujo) de un avatar completo; memoizado por su combinación de claves. */
export const heroRects = (l: AvatarLoadout): readonly SpriteRect[] => {
  const key = [l.skinTone, l.hairStyle, l.hairColor, l.accentKey, l.headgear, l.eyewear, l.frame].join('|');
  const cached = cache.get(key);
  if (cached) return cached;

  const skin = SKIN_COLORS[l.skinTone] ?? SKIN_COLORS['s2'];
  const palette = {
    s: skin,
    k: '#14110d',
    m: '#7a2a2a',
    a: ACCENT_COLORS[l.accentKey] ?? ACCENT_COLORS['crimson'],
    h: HAIR_COLOR_VALUES[l.hairColor] ?? HAIR_COLOR_VALUES['c1'],
  };
  const parts: (readonly SpriteRect[])[] = [buildRects(BODY, palette), buildRects(HEAD, palette), buildRects(HAIR[l.hairStyle] ?? HAIR['h1'], palette)];
  if (l.eyewear && EYEWEAR_COLORS[l.eyewear]) parts.push(buildRects(EYEWEAR_LAYER, { v: EYEWEAR_COLORS[l.eyewear], w: '#f4f4f5' }));
  if (l.headgear && HEADGEAR[l.headgear]) parts.push(buildRects(HEADGEAR[l.headgear], { p: '#9333ea', y: '#f59e0b' }));
  if (l.frame && FRAME_COLORS[l.frame]) parts.push(buildRects(FRAME_LAYER, { f: FRAME_COLORS[l.frame] }));
  const rects = parts.flat();
  cache.set(key, rects);
  return rects;
};
