import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { ShopItem } from '../../../../core/models/shop.model';
import { ItemStatus } from '../../shop.utils';
import { ShopDetailComponent } from './shop-detail.component';

describe('ShopDetailComponent', () => {
  const item = (over: Partial<ShopItem> = {}): ShopItem => ({
    id: 'a', code: 'A', name: 'Paleta arcana', description: 'Cambia el acento.', category: 'PALETTE', price: 200, minLevel: 2, maxStock: 1, effectKey: 'arcane', scope: 'SYSTEM', ...over,
  });
  function render(status: ItemStatus, opts: Partial<{ item: ShopItem | null; confirming: boolean; coinBalance: number; quantity: number }> = {}) {
    const fixture = TestBed.configureTestingModule({ imports: [ShopDetailComponent] }).createComponent(ShopDetailComponent);
    fixture.componentRef.setInput('item', opts.item === undefined ? item() : opts.item);
    fixture.componentRef.setInput('status', status);
    fixture.componentRef.setInput('confirming', opts.confirming ?? false);
    fixture.componentRef.setInput('coinBalance', opts.coinBalance ?? 0);
    fixture.componentRef.setInput('quantity', opts.quantity ?? 0);
    fixture.detectChanges();
    return fixture;
  }
  const el = (f: ComponentFixture<ShopDetailComponent>) => f.nativeElement as HTMLElement;

  it('sin artículo invita a elegir uno', () => {
    expect(el(render('AVAILABLE', { item: null })).textContent).toContain('Elige un artículo');
  });
  it('disponible: el primer clic pide confirmar y emite ask', () => {
    const f = render('AVAILABLE');
    let asked = 0;
    f.componentInstance.ask.subscribe(() => asked++);
    expect(el(f).textContent).toContain('Comprar · 200');
    el(f).querySelector<HTMLButtonElement>('button')?.click();
    expect(asked).toBe(1);
  });
  it('confirmando: el botón cambia a "Confirmar compra · 200" y hay cancelar', () => {
    const f = render('AVAILABLE', { confirming: true });
    let confirmed = 0, cancelled = 0;
    f.componentInstance.confirm.subscribe(() => confirmed++);
    f.componentInstance.cancel.subscribe(() => cancelled++);
    const buttons = el(f).querySelectorAll<HTMLButtonElement>('button');
    expect(buttons[0].textContent).toContain('Confirmar compra · 200');
    buttons[0].click();
    buttons[1].click();
    expect([confirmed, cancelled]).toEqual([1, 1]);
  });
  it('sin monedas explica cuántas faltan y no hay botón de compra', () => {
    const f = render('NO_COINS', { coinBalance: 150 });
    expect(el(f).textContent).toContain('Te faltan 50 monedas');
    expect(el(f).querySelector('button')).toBeNull();
  });
  it('bloqueado por nivel dice en qué nivel se desbloquea', () => {
    expect(el(render('LOCKED')).textContent).toContain('nivel 2');
  });
  it('tuyo: ofrece equipar; equipado: ofrece quitar', () => {
    const owned = render('OWNED');
    let value: boolean | null = null;
    owned.componentInstance.equip.subscribe((v) => (value = v));
    el(owned).querySelector<HTMLButtonElement>('button')?.click();
    expect(value).toBe(true);
    TestBed.resetTestingModule();
    const on = render('EQUIPPED');
    expect(el(on).textContent).toContain('Equipado');
    on.componentInstance.equip.subscribe((v) => (value = v));
    el(on).querySelector<HTMLButtonElement>('button')?.click();
    expect(value).toBe(false);
  });
  it('una paleta muestra el probador con su data-palette; un título muestra su vista previa', () => {
    expect(el(render('AVAILABLE')).querySelector('[data-testid="shop-tryout"]')?.getAttribute('data-palette')).toBe('arcane');
    TestBed.resetTestingModule();
    const t = render('AVAILABLE', { item: item({ category: 'TITLE', name: 'Cronista del equipo' }) });
    expect(el(t).querySelector('[data-testid="shop-title-preview"]')?.textContent).toContain('Cronista del equipo');
    expect(el(t).querySelector('[data-testid="shop-tryout"]')).toBeNull();
  });
  it('un consumible muestra cuántas unidades tienes', () => {
    expect(el(render('AVAILABLE', { item: item({ category: 'CONSUMABLE', maxStock: 3 }), quantity: 2 })).textContent).toContain('2 / 3');
  });

  describe('recompensa propia', () => {
    const mine = item({ category: 'CUSTOM', scope: 'USER_CUSTOM', code: null, name: 'Tarde de cine', price: 150, effectKey: 'custom' });

    it('usa "Canjear" y "Confirmar canje · 150" en vez de comprar', () => {
      const f = render('AVAILABLE', { item: mine });
      expect(el(f).textContent).toContain('Canjear · 150');
      TestBed.resetTestingModule();
      const c = render('AVAILABLE', { item: mine, confirming: true });
      expect(el(c).textContent).toContain('Confirmar canje · 150');
      expect(el(c).textContent).not.toContain('Confirmar compra');
    });
    it('no muestra probador y aclara que la cumple la persona', () => {
      const f = render('AVAILABLE', { item: mine });
      expect(el(f).querySelector('[data-testid="shop-tryout"]')).toBeNull();
      expect(el(f).textContent).toContain('recompensa real');
    });
    it('eliminar pide confirmación en línea', () => {
      const f = render('AVAILABLE', { item: mine });
      let asked = 0;
      f.componentInstance.askDelete.subscribe(() => asked++);
      const del = [...el(f).querySelectorAll<HTMLButtonElement>('button')].find((b) => b.textContent?.includes('Eliminar recompensa'));
      del?.click();
      expect(asked).toBe(1);
      TestBed.resetTestingModule();
      const g = TestBed.configureTestingModule({ imports: [ShopDetailComponent] }).createComponent(ShopDetailComponent);
      g.componentRef.setInput('item', mine);
      g.componentRef.setInput('status', 'AVAILABLE');
      g.componentRef.setInput('confirmingDelete', true);
      g.detectChanges();
      expect((g.nativeElement as HTMLElement).textContent).toContain('Confirmar eliminación');
    });
    it('un artículo del sistema no ofrece eliminar', () => {
      expect(el(render('AVAILABLE')).textContent).not.toContain('Eliminar');
    });
  });
});
