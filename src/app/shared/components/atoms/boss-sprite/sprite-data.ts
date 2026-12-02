/**
 * Monstruos 16x16 para el Boss. Cada uno es media cuadrícula de 8 columnas y 16 filas
 * (se espeja al dibujar) más su paleta: `.` vacío, el resto son claves de color.
 */
export type SpriteId = 'slime' | 'bat' | 'skull' | 'ghost' | 'golem' | 'demon';

export interface SpriteDefinition {
  label: string;
  palette: Readonly<Record<string, string>>;
  /** 16 filas de 8 caracteres: la mitad izquierda. */
  rows: readonly string[];
}

export const SPRITES: Readonly<Record<SpriteId, SpriteDefinition>> = {
  slime: {
    label: 'Slime',
    palette: { o: '#1d3b2a', b: '#5fae6b', l: '#9fdc9c', d: '#3f8350', w: '#fff', k: '#14110d', a: '#14110d' },
    rows: [
      '........',
      '........',
      '........',
      '......oo',
      '....oobb',
      '...obbbb',
      '..obbllb',
      '..oblllb',
      '.obbbbbb',
      '.obwwkbb',
      '.obwwkbb',
      '.obbbbbb',
      '.obbbaaa',
      '.obdbbbb',
      '.oddddbd',
      '..oooooo',
    ],
  },
  bat: {
    label: 'Murciélago',
    palette: { o: '#2a1d3b', b: '#7a5fae', l: '#a98fd8', d: '#4f3d83', w: '#fff', k: '#14110d', a: '#de5a62' },
    rows: [
      '........',
      '.....o..',
      '.....oo.',
      'o....obo',
      'od...obb',
      'odd.obbb',
      'oddoobbb',
      'odddobwk',
      'oddddbbb',
      '.oddddbb',
      '..oddobb',
      '...odobb',
      '....obab',
      '.....oob',
      '......oo',
      '........',
    ],
  },
  skull: {
    label: 'Calavera',
    palette: { o: '#2b2a26', b: '#e8e2d0', l: '#fffdf4', d: '#b3ab92', w: '#14110d', k: '#de5a62', a: '#2b2a26' },
    rows: [
      '........',
      '...ooooo',
      '..obbbbb',
      '.obllbbb',
      '.obbbbbb',
      'obbbbbbb',
      'obwwwbbb',
      'obwkwbbb',
      'obwwwbbb',
      'obbbboob',
      '.obbbboo',
      '.oboobob',
      '.obobobd',
      '..oooooo',
      '........',
      '........',
    ],
  },
  ghost: {
    label: 'Fantasma',
    palette: { o: '#2c3d52', b: '#cfe3f5', l: '#ffffff', d: '#98b6d3', w: '#14110d', k: '#14110d', a: '#de5a62' },
    rows: [
      '........',
      '....oooo',
      '..oobbbb',
      '.obbllbb',
      '.obllbbb',
      'obbbbbbb',
      'obbwwbbb',
      'obbwwbbb',
      'obbbbbbb',
      'obbbaaab',
      'obbbbbbb',
      'obbbbbbb',
      'obdbbobb',
      'obo.obob',
      '.o...o.o',
      '........',
    ],
  },
  golem: {
    label: 'Gólem',
    palette: { o: '#2e2a26', b: '#8c8579', l: '#b9b2a4', d: '#5c564c', w: '#ebc45a', k: '#ebc45a', a: '#ebc45a' },
    rows: [
      '........',
      '...ooooo',
      '..obbbbb',
      '..oblllb',
      '..obwwbb',
      '..obbbbb',
      'ooobbbbb',
      'obbbbbbb',
      'oblbbbbb',
      'obbbbddb',
      'obbbbbbb',
      'oobbbbbb',
      '.obbbbbb',
      '..obbbbo',
      '..obbboo',
      '..ooooo.',
    ],
  },
  demon: {
    label: 'Demonio',
    palette: { o: '#3b1d22', b: '#c8484f', l: '#f08a8e', d: '#8f2f36', w: '#fff', k: '#14110d', a: '#ebc45a', h: '#f4f4f5' },
    rows: [
      'o.......',
      'oo......',
      'obo...oo',
      'obbo.obb',
      '.obbobbb',
      '..obbbbb',
      '..obbbbb',
      '..obwkbb',
      '..obwkbb',
      '..obbbbb',
      '..obblbb',
      '..obbhhh',
      '..obbddd',
      '...obbbb',
      '....oooo',
      '........',
    ],
  },
};

export const SPRITE_IDS: readonly SpriteId[] = ['slime', 'bat', 'skull', 'ghost', 'golem', 'demon'];
