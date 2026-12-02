import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { BossSpriteComponent } from './boss-sprite.component';
import { SPRITE_IDS } from './sprite-data';
import { spriteRects } from './sprite.utils';

describe('BossSpriteComponent', () => {
  function render(sprite: (typeof SPRITE_IDS)[number], defeated = false) {
    const fixture = TestBed.configureTestingModule({ imports: [BossSpriteComponent] }).createComponent(BossSpriteComponent);
    fixture.componentRef.setInput('sprite', sprite);
    fixture.componentRef.setInput('defeated', defeated);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('pinta un rect por píxel y nombra al monstruo', () => {
    const el = render('slime');
    const svg = el.querySelector('svg');
    expect(svg?.getAttribute('aria-label')).toBe('Slime');
    expect(svg?.getAttribute('shape-rendering')).toBe('crispEdges');
    expect(el.querySelectorAll('rect')).toHaveLength(spriteRects('slime').length);
  });

  it('derrotado: lo dice en el aria-label y marca la clase', () => {
    const el = render('demon', true);
    expect(el.querySelector('svg')?.getAttribute('aria-label')).toBe('Demonio, derrotado');
    expect(el.querySelector('svg')?.classList.contains('defeated')).toBe(true);
  });
});
