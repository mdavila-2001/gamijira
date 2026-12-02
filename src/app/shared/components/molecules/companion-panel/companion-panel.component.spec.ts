import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { describe, expect, it } from 'vitest';
import { CompanionPanelComponent } from './companion-panel.component';

describe('CompanionPanelComponent', () => {
  function render(inputs: Partial<{ collapsed: boolean; activeFocusId: string | null; message: string }> = {}): ComponentFixture<CompanionPanelComponent> {
    const f = TestBed.configureTestingModule({ imports: [CompanionPanelComponent], providers: [provideRouter([])] }).createComponent(CompanionPanelComponent);
    f.componentRef.setInput('message', inputs.message ?? 'Sin pendientes por ahora.');
    f.componentRef.setInput('collapsed', inputs.collapsed ?? false);
    f.componentRef.setInput('activeFocusId', inputs.activeFocusId ?? null);
    f.detectChanges();
    return f;
  }
  const el = (f: ComponentFixture<CompanionPanelComponent>) => f.nativeElement as HTMLElement;

  it('muestra el mensaje de Kibo y el botón para iniciar un enfoque', () => {
    const f = render({ message: 'Buen ritmo' });
    let started = 0;
    f.componentInstance.startFocus.subscribe(() => started++);
    expect(el(f).querySelector('[data-testid="companion-message"]')?.textContent).toContain('Buen ritmo');
    el(f).querySelector<HTMLButtonElement>('[data-testid="focus-start"]')?.click();
    expect(started).toBe(1);
  });
  it('con un enfoque en curso ofrece volver a él en vez de iniciar otro', () => {
    const f = render({ activeFocusId: 'abc' });
    expect(el(f).querySelector('[data-testid="focus-start"]')).toBeNull();
    expect(el(f).querySelector('a[data-testid="focus-resume"]')?.getAttribute('href')).toBe('/focus/abc');
  });
  it('con el menú colapsado solo queda el avatar', () => {
    const f = render({ collapsed: true });
    expect(el(f).querySelector('app-companion-avatar')).not.toBeNull();
    expect(el(f).querySelector('[data-testid="companion-message"]')).toBeNull();
    expect(el(f).querySelector('button')).toBeNull();
  });
});
