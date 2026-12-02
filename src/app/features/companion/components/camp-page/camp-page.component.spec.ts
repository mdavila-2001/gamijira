import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { describe, expect, it, vi } from 'vitest';
import { DailyWrapUp } from '../../../../core/models/companion.model';
import { CompanionPageActions } from '../../state/companion.actions';
import { initialCompanionState } from '../../state/companion.feature';
import { CampPageComponent } from './camp-page.component';

const wrap = (over: Partial<DailyWrapUp> = {}): DailyWrapUp => ({ completedToday: 3, xpEarnedToday: 180, coinsEarnedToday: 60, streakProtected: true, restDayAvailableCount: 1, restDayActiveTomorrow: false, ...over });

describe('CampPageComponent', () => {
  function render(w: DailyWrapUp | null, extra: Partial<typeof initialCompanionState> = {}) {
    TestBed.configureTestingModule({
      imports: [CampPageComponent],
      providers: [
        provideRouter([]),
        provideMockStore({ initialState: { companion: { ...initialCompanionState, summary: w ? { mood: 'RESTING', restDayActive: false, dailyWrapUp: w, completedToday: 3, pendingToday: 0, stagnantCount: 0, activeFocusId: null } : null, ...extra } } }),
      ],
    });
    const f = TestBed.createComponent(CampPageComponent);
    f.detectChanges();
    return { f, el: f.nativeElement as HTMLElement, store: TestBed.inject(MockStore) };
  }
  const text = (el: HTMLElement, id: string) => el.querySelector(`[data-testid="${id}"]`)?.textContent?.trim();

  it('pide cargar el resumen al entrar', () => {
    const { store } = render(null);
    const spy = vi.spyOn(store, 'dispatch');
    TestBed.createComponent(CampPageComponent).detectChanges();
    expect(spy).toHaveBeenCalledWith(CompanionPageActions.load());
  });
  it('sin resumen todavía muestra un estado de carga', () => {
    expect(render(null).el.textContent).toContain('Preparando el resumen');
  });
  it('muestra los números del día y la racha protegida', () => {
    const { el } = render(wrap());
    expect([text(el, 'camp-completed'), text(el, 'camp-xp'), text(el, 'camp-coins'), text(el, 'camp-passes')]).toEqual(['3', '180', '60', '1']);
    expect(text(el, 'camp-streak')).toContain('Protegida');
    expect(el.querySelector('app-companion-avatar svg')?.getAttribute('aria-label')).toBe('Kibo, descansando');
  });
  it('racha aún sin proteger se dice sin dramatismo', () => {
    expect(text(render(wrap({ streakProtected: false })).el, 'camp-streak')).toContain('Aún sin proteger hoy');
  });
  it('con pase: ofrece "Programar descanso mañana · usa 1 pase"; al pulsar pide confirmar en línea', () => {
    const { el, store } = render(wrap());
    const spy = vi.spyOn(store, 'dispatch');
    const btn = el.querySelector<HTMLButtonElement>('[data-testid="camp-schedule"] button');
    expect(btn?.textContent).toContain('Programar descanso mañana · usa 1 pase');
    btn?.click();
    expect(spy).toHaveBeenCalledWith(CompanionPageActions.askRestDay());
  });
  it('confirmando: botón "Confirmar descanso mañana" y cancelar', () => {
    const { el, store } = render(wrap(), { confirmingRest: true });
    const spy = vi.spyOn(store, 'dispatch');
    const buttons = el.querySelectorAll<HTMLButtonElement>('[data-testid="camp-rest"] button');
    expect(buttons[0].textContent).toContain('Confirmar descanso mañana');
    buttons[0].click();
    buttons[1].click();
    expect(spy).toHaveBeenCalledWith(CompanionPageActions.confirmRestDay());
    expect(spy).toHaveBeenCalledWith(CompanionPageActions.cancelRestDay());
  });
  it('sin pase: explica y manda a la tienda; no hay botón de programar', () => {
    const { el } = render(wrap({ restDayAvailableCount: 0 }));
    expect(text(el, 'camp-rest')).toContain('Sin pases de descanso');
    expect(el.querySelector('[data-testid="camp-schedule"]')).toBeNull();
    expect(el.querySelector('a[data-testid="camp-shop"]')?.getAttribute('href')).toBe('/shop');
  });
  it('con el descanso ya programado lo confirma y no ofrece programar otro', () => {
    const { el } = render(wrap({ restDayActiveTomorrow: true, restDayAvailableCount: 0 }));
    expect(text(el, 'camp-rest')).toContain('Descanso programado para mañana');
    expect(el.querySelector('[data-testid="camp-schedule"]')).toBeNull();
  });
});
