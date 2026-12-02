import { ShopCategory } from '../../../../core/models/shop.model';
import { buildRects, SpriteRect } from '../../../../shared/components/atoms/boss-sprite/sprite.utils';

/** Íconos 16x16 (media cuadrícula espejada) de cada tipo de artículo. `.` es vacío. */
type IconDef = { rows: readonly string[]; palette: Readonly<Record<string, string>> };

const CRYSTAL: IconDef = {
  palette: { o: '#0e4a5a', c: '#22d3ee', w: '#e6fbff' },
  rows: ['........', '.......o', '......oc', '.....ocw', '....occw', '...occcc', '..ocwccc', '..occccc', '..occccc', '...occcc', '....occc', '.....occ', '......oc', '.......o', '........', '........'],
};

const LANTERN: IconDef = {
  palette: { o: '#3b2a0a', b: '#b9770e', y: '#f59e0b', w: '#fde68a' },
  rows: ['........', '......oo', '.....o..', '....oooo', '...obbbb', '...obyyy', '...obyww', '...obyww', '...obyyy', '...obbbb', '....oooo', '....obbb', '.....ooo', '........', '........', '........'],
};

const SCROLL: IconDef = {
  palette: { o: '#3b2a0a', y: '#f59e0b', k: '#7c4a03' },
  rows: ['........', '........', '..oooooo', '..oyyyyy', '..oyyyyy', '..oykkkk', '..oyyyyy', '..oykkkk', '..oyyyyy', '..oooooo', '........', '........', '........', '........', '........', '........'],
};

const GIFT: IconDef = {
  palette: { o: '#3b0d19', r: '#e11d48', w: '#f4f4f5' },
  rows: ['........', '........', '.....oow', '....orrw', '..oooooo', '..orrrrw', '..orrrrw', '..owwwww', '..orrrrw', '..orrrrw', '..oooooo', '........', '........', '........', '........', '........'],
};

/** Una muestra de la paleta: un cuadrado del color de acento que da. */
const SWATCH_COLORS: Readonly<Record<string, string>> = {
  arcane: '#9333ea',
  cyber: '#22d3ee',
  gold: '#f59e0b',
  emerald: '#10b981',
};

const swatch = (effectKey: string): IconDef => ({
  palette: { o: '#09090d', a: SWATCH_COLORS[effectKey] ?? '#9ca3af', l: '#f4f4f5' },
  rows: ['........', '........', '..oooooo', '..oaaaaa', '..oalaaa', '..oaaaaa', '..oaaaaa', '..oaaaaa', '..oaaaaa', '..oooooo', '........', '........', '........', '........', '........', '........'],
});

const cache = new Map<string, readonly SpriteRect[]>();

/** Ícono del artículo según su categoría y clave de efecto; memoizado. */
export const itemIconRects = (category: ShopCategory, effectKey: string): readonly SpriteRect[] => {
  const key = `${category}:${effectKey}`;
  const cached = cache.get(key);
  if (cached) return cached;
  const def: IconDef =
    category === 'PALETTE' ? swatch(effectKey)
    : category === 'TITLE' ? SCROLL
    : category === 'CUSTOM' ? GIFT
    : effectKey === 'rest_day' ? LANTERN
    : CRYSTAL;
  const rects = buildRects(def.rows, def.palette);
  cache.set(key, rects);
  return rects;
};

export const ICON_DEFS_FOR_TESTS: readonly IconDef[] = [CRYSTAL, LANTERN, SCROLL, GIFT, swatch('arcane')];
