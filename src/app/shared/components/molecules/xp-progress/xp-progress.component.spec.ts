import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { User } from '../../../../core/models/user.model';
import { XpProgressComponent } from './xp-progress.component';

describe('XpProgressComponent', () => {
  let fixture: ComponentFixture<XpProgressComponent>;
  let component: XpProgressComponent;

  const user = (totalXp: number, currentLevel: number): User => ({
    id: 'u1',
    email: 'ana@t.local',
    username: 'ana',
    firstName: 'Ana',
    middleName: null,
    paternalSurname: 'Torres',
    maternalSurname: null,
    systemRole: 'USER',
    totalXp,
    currentLevel,
    currentStreak: 3,
  });

  const render = (u: User | null, levelFactor: number | null): string => {
    fixture.componentRef.setInput('user', u);
    fixture.componentRef.setInput('levelFactor', levelFactor);
    fixture.detectChanges();
    return (fixture.nativeElement as HTMLElement).textContent?.replace(/\s+/g, ' ') ?? '';
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [XpProgressComponent] }).compileComponents();
    fixture = TestBed.createComponent(XpProgressComponent);
    component = fixture.componentInstance;
  });

  it('con el factor por defecto (0,1) calcula el avance dentro del nivel: 1518 XP, nivel 4 → 88 %', () => {
    const text = render(user(1518, 4), null);

    expect(text).toContain('1518 / 1600 XP (88%)');
  });

  it('usa el factor de las reglas: con 0,15 los 1000 XP están en el nivel 5 y avanzan 72 % hacia 1112 XP', () => {
    const text = render(user(1000, 5), 0.15);

    expect(text).toContain('1000 / 1112 XP (72%)');
    expect(component.progress).toEqual({ currentFloorXp: 712, nextLevelXp: 1112, percentage: 72 });
  });

  it('el mismo XP da otro resultado con el factor por defecto, así que el factor sí importa', () => {
    expect(render(user(1000, 4), null)).toContain('1000 / 1600 XP (14%)');
  });

  it('no se descuadra si el nivel guardado en la sesión quedó viejo tras cambiar el factor', () => {
    // Nivel 4 era el de antes del cambio; con 0,15 le corresponde el 5. Con el nivel viejo daría 100 %.
    const text = render(user(1000, 4), 0.15);

    expect(text).toContain('1000 / 1112 XP (72%)');
  });

  it('la etiqueta de nivel coincide con la barra: muestra el nivel de las reglas y no el viejo de la sesión', () => {
    const text = render(user(1000, 4), 0.15);

    expect(component.level).toBe(5);
    expect(text).toContain('Nivel 5 · 1000 XP');
    expect(text).toContain('Nv. 5');
    expect(text).not.toContain('Nv. 4');
  });

  it('cuando la sesión está al día muestra el mismo nivel que guarda el servidor', () => {
    const text = render(user(1518, 4), null);

    expect(component.level).toBe(4);
    expect(text).toContain('Nivel 4 · 1518 XP');
  });

  it('ignora un factor inválido (cero o negativo) y usa el valor por defecto', () => {
    expect(render(user(1518, 4), 0)).toContain('1518 / 1600 XP (88%)');
    expect(render(user(1518, 4), -2)).toContain('1518 / 1600 XP (88%)');
  });

  it('sin usuario no dibuja nada', () => {
    expect(render(null, 0.15).trim()).toBe('');
  });
});
