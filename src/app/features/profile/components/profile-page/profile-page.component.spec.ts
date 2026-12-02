import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { describe, expect, it, vi } from 'vitest';
import { User } from '../../../../core/models/user.model';
import { ProfilePageActions } from '../../state/profile.actions';
import { initialProfileState, ProfileState } from '../../state/profile.feature';
import { initialShopState } from '../../../shop/state/shop.feature';
import { ProfilePageComponent } from './profile-page.component';

const user = { id: 'u', firstName: 'Ana', paternalSurname: 'Torres', totalXp: 1526, currentLevel: 4, currentStreak: 15 } as User;
const loadedState: ProfileState = {
  loaded: true, loading: false, error: null,
  masteries: [
    { key: 'CONSISTENCY', label: 'Constancia', count: 14, level: 2, progressPercent: 60, nextAt: 20 },
    { key: 'EXECUTION', label: 'Ejecución', count: 1, level: 1, progressPercent: 20, nextAt: 5 },
    { key: 'COLLABORATION', label: 'Colaboración', count: 90, level: 10, progressPercent: 100, nextAt: null },
  ],
  transactions: [
    { id: '1', amount: 25, type: 'EARN_TASK', referenceId: 'r', balanceAfter: 100, createdAt: '2026-12-02T17:00:00.000Z', label: 'Estudiar' },
    { id: '2', amount: -80, type: 'SPEND_SHOP', referenceId: 'r2', balanceAfter: 20, createdAt: '2026-12-02T18:00:00.000Z', label: 'Congelador de racha' },
  ],
};

describe('ProfilePageComponent', () => {
  function render(profile: Partial<ProfileState>) {
    TestBed.configureTestingModule({
      imports: [ProfilePageComponent],
      providers: [
        provideRouter([]),
        provideMockStore({
          initialState: {
            auth: { user, token: 't', isAuthenticated: true, isLoading: false, error: null },
            gamification: { settings: null },
            economy: { coinBalance: 249 },
            companion: { summary: null, error: null, confirmingRest: false, scheduling: false },
            shop: initialShopState,
            profile: { ...initialProfileState, ...profile },
          },
        }),
      ],
    });
    const f = TestBed.createComponent(ProfilePageComponent);
    f.detectChanges();
    return { f, el: f.nativeElement as HTMLElement, store: TestBed.inject(MockStore) };
  }
  const text = (el: HTMLElement, id: string) => el.querySelector(`[data-testid="${id}"]`)?.textContent?.replace(/\s+/g, ' ').trim();

  it('al entrar pide cargar la ficha', () => {
    const { store } = render({ loaded: true });
    const spy = vi.spyOn(store, 'dispatch');
    TestBed.createComponent(ProfilePageComponent).detectChanges();
    expect(spy).toHaveBeenCalledWith(ProfilePageActions.enter());
  });
  it('estado de carga', () => {
    expect(text(render({ loading: true }).el, 'profile-loading')).toContain('Cargando tu ficha');
  });
  it('estado de error con reintento que vuelve a pedir la ficha', () => {
    const { el, store } = render({ error: 'No se pudo cargar tu ficha.' });
    const spy = vi.spyOn(store, 'dispatch');
    expect(text(el, 'profile-error')).toContain('No se pudo cargar tu ficha.');
    el.querySelector<HTMLButtonElement>('[data-testid="profile-error"] button')?.click();
    expect(spy).toHaveBeenCalledWith(ProfilePageActions.enter());
  });
  it('ficha: nombre, nivel, monedas y enlace a la tienda', () => {
    const { el } = render(loadedState);
    expect(text(el, 'profile-name')).toBe('Ana Torres');
    expect(text(el, 'profile-level')).toBe('4');
    expect(text(el, 'profile-coins')).toContain('249');
    expect(el.querySelector('a[data-testid="profile-shop"]')?.getAttribute('href')).toBe('/shop');
  });
  it('maestrías con cifras explícitas, barra con scaleX y el nivel máximo dicho', () => {
    const { el } = render(loadedState);
    expect(text(el, 'mastery-CONSISTENCY')).toContain('14 tareas · Nivel 2');
    expect(text(el, 'mastery-EXECUTION')).toContain('1 tarea · Nivel 1');
    expect(el.querySelector('[data-testid="mastery-CONSISTENCY"] .fill')?.getAttribute('style')).toContain('scaleX(0.6)');
    expect(text(el, 'mastery-COLLABORATION')).toContain('Nivel máximo');
  });
  it('libro: ingresos en positivo, gastos en negativo y el saldo de cada fila', () => {
    const rows = [...render(loadedState).el.querySelectorAll('[data-testid="ledger-row"]')].map((r) => r.textContent?.replace(/\s+/g, ' ').trim());
    expect(rows[0]).toContain('Tarea completada · Estudiar');
    expect(rows[0]).toContain('Ingreso');
    expect(rows[0]).toContain('+25');
    expect(rows[1]).toContain('Compra en la tienda · Congelador de racha');
    expect(rows[1]).toContain('Gasto');
    expect(rows[1]).toContain('−80');
    expect(rows[1]).toContain('20');
  });
  it('libro vacío invita a completar una tarea', () => {
    expect(text(render({ ...loadedState, transactions: [] }).el, 'ledger-empty')).toContain('Aún no hay movimientos');
  });
});
