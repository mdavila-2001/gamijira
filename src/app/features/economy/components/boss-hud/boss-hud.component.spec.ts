import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { BossView } from '../../../../core/models/rewards.model';
import { BossHudComponent } from './boss-hud.component';

describe('BossHudComponent', () => {
  const boss = (over: Partial<BossView> = {}): BossView => ({
    weekStart: '2026-11-30', weekEnd: '2026-12-06', maxHp: 10, hp: 4,
    defeated: false, claimed: false, claimable: false, chestCoins: 60, ...over,
  });
  function render(b: BossView | null, hpPercent = 40, claiming = false): ComponentFixture<BossHudComponent> {
    const fixture = TestBed.configureTestingModule({ imports: [BossHudComponent] }).createComponent(BossHudComponent);
    fixture.componentRef.setInput('boss', b);
    fixture.componentRef.setInput('hpPercent', hpPercent);
    fixture.componentRef.setInput('claiming', claiming);
    fixture.detectChanges();
    return fixture;
  }
  const text = (f: ComponentFixture<BossHudComponent>): string => (f.nativeElement as HTMLElement).textContent ?? '';

  it('sin Boss no pinta nada', () => {
    expect(text(render(null)).trim()).toBe('');
  });
  it('muestra la vida con número y escala la barra', () => {
    const f = render(boss());
    expect(text(f)).toContain('4 de 10 de vida');
    expect(text(f)).toContain('Completa 4 tareas');
    expect((f.nativeElement as HTMLElement).querySelector<HTMLElement>('.boss-fill')?.style.transform).toBe('scaleX(0.4)');
  });
  it('sin tareas invita a crear una', () => {
    expect(text(render(boss({ maxHp: 0, hp: 0 }), 0))).toContain('Aún no hay tareas');
  });
  it('derrotado y reclamable ofrece el botón con las monedas y lo emite', () => {
    const f = render(boss({ defeated: true, hp: 0, claimable: true }), 0);
    let emitted = 0;
    f.componentInstance.claim.subscribe(() => emitted++);
    expect(text(f)).toContain('Reclamar 60 monedas');
    (f.nativeElement as HTMLElement).querySelector<HTMLButtonElement>('button')?.click();
    expect(emitted).toBe(1);
  });
  it('con el cofre abierto lo dice y no hay botón', () => {
    const f = render(boss({ defeated: true, hp: 0, claimed: true }), 0);
    expect(text(f)).toContain('Cofre abierto');
    expect((f.nativeElement as HTMLElement).querySelector('button')).toBeNull();
  });
  it('derrotado pero sin aporte explica por qué no hay cofre', () => {
    expect(text(render(boss({ defeated: true, hp: 0 }), 0))).toContain('Solo quien aportó');
  });
});
