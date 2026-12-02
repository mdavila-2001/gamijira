import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { CompanionAvatarComponent } from './companion-avatar.component';
import { kiboRects } from './kibo.utils';

describe('CompanionAvatarComponent', () => {
  function render(mood: 'CALM' | 'RESTING' | 'FOCUSED', size?: 32 | 48 | 64 | 120) {
    const f = TestBed.configureTestingModule({ imports: [CompanionAvatarComponent] }).createComponent(CompanionAvatarComponent);
    f.componentRef.setInput('mood', mood);
    if (size) f.componentRef.setInput('size', size);
    f.detectChanges();
    return f.nativeElement as HTMLElement;
  }
  it('pinta un rect por píxel y nombra el ánimo', () => {
    const el = render('RESTING');
    expect(el.querySelector('svg')?.getAttribute('aria-label')).toBe('Kibo, descansando');
    expect(el.querySelectorAll('rect')).toHaveLength(kiboRects('RESTING').length);
  });
  it('respeta el tamaño y mantiene los bordes nítidos', () => {
    const svg = render('CALM', 120).querySelector('svg');
    expect(svg?.getAttribute('width')).toBe('120');
    expect(svg?.getAttribute('shape-rendering')).toBe('crispEdges');
  });
  it('cambia de dibujo al cambiar de ánimo', () => {
    const f = TestBed.configureTestingModule({ imports: [CompanionAvatarComponent] }).createComponent(CompanionAvatarComponent);
    f.componentRef.setInput('mood', 'CALM');
    f.detectChanges();
    const calm = (f.nativeElement as HTMLElement).querySelector('svg')!.innerHTML;
    f.componentRef.setInput('mood', 'FOCUSED');
    f.detectChanges();
    expect((f.nativeElement as HTMLElement).querySelector('svg')!.innerHTML).not.toBe(calm);
  });
});
