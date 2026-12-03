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

const HAT_WIZARD: IconDef = {
  palette: { o: '#2a1442', p: '#9333ea', y: '#f59e0b' },
  rows: ['........', '.......o', '......op', '.....opp', '....oppp', '....oppy', '...opppp', '..oppppp', '.ooooooo', '........', '........', '........', '........', '........', '........', '........'],
};
const HAT_CROWN: IconDef = {
  palette: { o: '#3b2a0a', y: '#f59e0b', r: '#e11d48' },
  rows: ['........', '........', '........', '...o.o.o', '...oyoyo', '...oyyyy', '...oyryy', '...oyyyy', '...ooooo', '........', '........', '........', '........', '........', '........', '........'],
};
const VISOR_TACTICAL: IconDef = {
  palette: { o: '#0e4a5a', v: '#22d3ee', w: '#e6fbff' },
  rows: ['........', '........', '........', '........', '..oooooo', '..ovwvvv', '..ovvvvv', '..oooooo', '........', '........', '........', '........', '........', '........', '........', '........'],
};
const VISOR_AMBER: IconDef = {
  palette: { o: '#3b2a0a', v: '#f59e0b', w: '#fde68a' },
  rows: VISOR_TACTICAL.rows,
};
const FRAME_ICON = (color: string): IconDef => ({
  palette: { f: color, e: '#1c1c28' },
  rows: ['........', '..ffffff', '..feeeee', '..feeeee', '..feeeee', '..feeeee', '..feeeee', '..feeeee', '..feeeee', '..ffffff', '........', '........', '........', '........', '........', '........'],
});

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
    : category === 'HEADGEAR' ? (effectKey === 'crown' ? HAT_CROWN : HAT_WIZARD)
    : category === 'EYEWEAR' ? (effectKey === 'amber' ? VISOR_AMBER : VISOR_TACTICAL)
    : category === 'FRAME' ? FRAME_ICON(effectKey === 'gold' ? '#f59e0b' : '#e11d48')
    : effectKey === 'rest_day' ? LANTERN
    : CRYSTAL;
  const rects = buildRects(def.rows, def.palette);
  cache.set(key, rects);
  return rects;
};

export const ICON_DEFS_FOR_TESTS: readonly IconDef[] = [CRYSTAL, LANTERN, SCROLL, GIFT, swatch('arcane'), HAT_WIZARD, HAT_CROWN, VISOR_TACTICAL, VISOR_AMBER, FRAME_ICON('#e11d48')];
