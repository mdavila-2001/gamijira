import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { User } from '../../../../core/models/user.model';
import { XpProgress } from '../../../../core/state/gamification/gamification.selectors';
import { XpProgressComponent } from './xp-progress.component';

describe('XpProgressComponent (presentacional)', () => {
  let fixture: ComponentFixture<XpProgressComponent>;

  const user: User = {
    id: 'u1',
    email: 'ana@t.local',
    username: 'ana',
    firstName: 'Ana',
    middleName: null,
    paternalSurname: 'Torres',
    maternalSurname: null,
    systemRole: 'USER',
    totalXp: 1518,
    currentLevel: 4,
    currentStreak: 3,
  };
  const progress: XpProgress = { currentFloorXp: 900, nextLevelXp: 1600, percentage: 88 };

  const render = (inputs: Record<string, unknown>): string => {
    for (const [key, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(key, value);
    }
    fixture.detectChanges();
    return (fixture.nativeElement as HTMLElement).textContent?.replace(/\s+/g, ' ') ?? '';
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [XpProgressComponent] }).compileComponents();
    fixture = TestBed.createComponent(XpProgressComponent);
  });

  it('muestra nivel, XP y avance exactamente como se los dan (no calcula nada)', () => {
    const text = render({ user, level: 4, progress, coinBalance: 0 });

    expect(text).toContain('Nivel 4 · 1518 XP');
    expect(text).toContain('Nv. 4');
    expect(text).toContain('1518 / 1600 XP (88%)');
  });

  it('el nivel que se muestra es el recibido, aunque el de la sesión sea otro', () => {
    const text = render({ user: { ...user, currentLevel: 4 }, level: 6, progress, coinBalance: 0 });

    expect(text).toContain('Nivel 6');
    expect(text).not.toContain('Nivel 4');
  });

  it('muestra el saldo de monedas con una etiqueta accesible', () => {
    render({ user, level: 4, progress, coinBalance: 95 });

    const amount = (fixture.nativeElement as HTMLElement).querySelector('.coin-amount');
    expect(amount?.textContent?.trim()).toBe('95');
    expect(amount?.getAttribute('aria-label')).toBe('Monedas');
  });

  it('con saldo 0 muestra "0" y no oculta el contador', () => {
    render({ user, level: 1, progress, coinBalance: 0 });

    expect((fixture.nativeElement as HTMLElement).querySelector('.coin-amount')?.textContent?.trim()).toBe('0');
  });

  it('con el menú colapsado solo queda el nivel: sin nombre, barra ni monedas', () => {
    const text = render({ user, level: 4, progress, coinBalance: 95, collapsed: true });

    expect(text).toContain('4');
    expect(text).not.toContain('Ana Torres');
    expect(text).not.toContain('monedas');
    expect((fixture.nativeElement as HTMLElement).querySelector('.coin-amount')).toBeNull();
  });

  it('sin usuario no dibuja nada', () => {
    expect(render({ user: null }).trim()).toBe('');
  });
});
