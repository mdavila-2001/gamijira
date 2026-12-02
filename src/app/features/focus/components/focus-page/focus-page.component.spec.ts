import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { describe, expect, it, vi } from 'vitest';
import { FocusSession } from '../../../../core/models/companion.model';
import { FocusPageActions } from '../../state/focus.actions';
import { initialFocusState } from '../../state/focus.feature';
import { FocusPageComponent } from './focus-page.component';

const T0 = Date.parse('2026-12-02T10:00:00.000Z');
const session = (over: Partial<FocusSession> = {}): FocusSession => ({ id: 'f1', plannedMinutes: 25, status: 'ACTIVE', startedAt: new Date(T0).toISOString(), endedAt: null, rewardCoins: 0, ...over });

describe('FocusPageComponent', () => {
  function render(focus: Partial<typeof initialFocusState>) {
    TestBed.configureTestingModule({
      imports: [FocusPageComponent],
      providers: [
        provideMockStore({ initialState: { focus: { ...initialFocusState, ...focus } } }),
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: { get: () => 'f1' } } } },
        { provide: Router, useValue: { navigate: vi.fn() } },
      ],
    });
    const fixture = TestBed.createComponent(FocusPageComponent);
    fixture.detectChanges();
    return { fixture, el: fixture.nativeElement as HTMLElement, store: TestBed.inject(MockStore) };
  }

  it('al entrar pide cargar la sesión', () => {
    const { store } = render({});
    const spy = vi.spyOn(store, 'dispatch');
    TestBed.createComponent(FocusPageComponent).detectChanges();
    expect(spy).toHaveBeenCalledWith(FocusPageActions.enter({ id: 'f1' }));
  });
  it('con un enfoque activo muestra el reloj y deshabilita "Completar" hasta el final', () => {
    const { el } = render({ session: session(), now: T0 + 600_000 });
    expect(el.querySelector('[data-testid="focus-clock"]')?.textContent?.trim()).toBe('15:00');
    expect(el.querySelector<HTMLButtonElement>('[data-testid="focus-complete"] button')?.disabled).toBe(true);
  });
  it('cerca del final habilita "Completar"', () => {
    const { el } = render({ session: session(), now: T0 + 25 * 60_000 - 20_000 });
    expect(el.querySelector<HTMLButtonElement>('[data-testid="focus-complete"] button')?.disabled).toBe(false);
  });
  it('abandonar pide confirmación en línea', () => {
    const { el } = render({ session: session(), now: T0, confirmingAbandon: true });
    expect(el.textContent).toContain('Confirmar abandono');
  });
  it('al terminar muestra las monedas ganadas', () => {
    const done = session({ status: 'COMPLETED', rewardCoins: 10 });
    const { el } = render({ session: done, completion: { session: done, coinsEarned: 10, coinBalance: 10 } });
    expect(el.querySelector('[data-testid="focus-done"]')?.textContent).toContain('Ganaste 10 monedas');
  });
  it('un enfoque ya cerrado no muestra reloj', () => {
    const { el } = render({ session: session({ status: 'ABANDONED' }) });
    expect(el.textContent).toContain('Enfoque abandonado');
    expect(el.querySelector('[data-testid="focus-clock"]')).toBeNull();
  });
});
