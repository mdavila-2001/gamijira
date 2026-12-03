import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { AvatarLoadout, DEFAULT_AVATAR_CONFIG } from '../../../../core/models/avatar.model';
import { HeroAvatarComponent } from './hero-avatar.component';
import { heroRects } from './hero.utils';

const loadout = (over: Partial<AvatarLoadout> = {}): AvatarLoadout => ({ ...DEFAULT_AVATAR_CONFIG, headgear: null, eyewear: null, frame: null, ...over });

describe('HeroAvatarComponent', () => {
  function render(l: AvatarLoadout | null, size?: 32 | 64 | 120, name = '') {
    const f = TestBed.configureTestingModule({ imports: [HeroAvatarComponent] }).createComponent(HeroAvatarComponent);
    f.componentRef.setInput('loadout', l);
    if (size) f.componentRef.setInput('size', size);
    f.componentRef.setInput('name', name);
    f.detectChanges();
    return f.nativeElement as HTMLElement;
  }
  it('dibuja un único SVG 16×16 con un rect por píxel de cada capa más el fondo', () => {
    const el = render(loadout());
    expect(el.querySelectorAll('svg')).toHaveLength(1);
    expect(el.querySelector('svg')?.getAttribute('viewBox')).toBe('0 0 16 16');
    expect(el.querySelectorAll('rect')).toHaveLength(1 + heroRects(loadout()).length);
  });
  it('respeta el tamaño y mantiene los bordes nítidos', () => {
    const svg = render(loadout(), 120).querySelector('svg');
    expect(svg?.getAttribute('width')).toBe('120');
    expect(svg?.getAttribute('shape-rendering')).toBe('crispEdges');
  });
  it('aria-label con el nombre', () => {
    expect(render(loadout(), 64, 'Ana').querySelector('svg')?.getAttribute('aria-label')).toBe('Avatar de Ana');
  });
  it('aria-label con los accesorios puestos', () => {
    expect(render(loadout({ headgear: 'wizard', frame: 'gold' }), 64, 'Ana').querySelector('svg')?.getAttribute('aria-label')).toBe('Avatar de Ana con sombrero, marco');
  });
  it('sin datos dibuja el avatar por defecto en vez de romperse', () => {
    expect(render(null).querySelectorAll('rect').length).toBeGreaterThan(40);
  });
  it('más accesorios, más capas', () => {
    expect(render(loadout({ headgear: 'crown', eyewear: 'amber', frame: 'crimson' })).querySelectorAll('rect').length).toBeGreaterThan(heroRects(loadout()).length + 1);
  });
});
