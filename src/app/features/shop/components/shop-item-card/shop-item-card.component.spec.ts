import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { ShopItem } from '../../../../core/models/shop.model';
import { ItemStatus } from '../../shop.utils';
import { ShopItemCardComponent } from './shop-item-card.component';

describe('ShopItemCardComponent', () => {
  const item = (over: Partial<ShopItem> = {}): ShopItem => ({
    id: 'a', code: 'PALETTE_ARCANE', name: 'Paleta arcana', description: 'Cambia el acento.', category: 'PALETTE', price: 200, minLevel: 2, maxStock: 1, effectKey: 'arcane', scope: 'SYSTEM', ...over,
  });
  function render(status: ItemStatus, opts: Partial<{ item: ShopItem; confirming: boolean; coinBalance: number; selected: boolean }> = {}): ComponentFixture<ShopItemCardComponent> {
    const f = TestBed.configureTestingModule({ imports: [ShopItemCardComponent] }).createComponent(ShopItemCardComponent);
    f.componentRef.setInput('item', opts.item ?? item());
    f.componentRef.setInput('status', status);
    f.componentRef.setInput('confirming', opts.confirming ?? false);
    f.componentRef.setInput('coinBalance', opts.coinBalance ?? 0);
    f.componentRef.setInput('selected', opts.selected ?? false);
    f.detectChanges();
    return f;
  }
  const el = (f: ComponentFixture<ShopItemCardComponent>) => f.nativeElement as HTMLElement;
  const btn = (f: ComponentFixture<ShopItemCardComponent>, text: string) => [...el(f).querySelectorAll<HTMLButtonElement>('button')].find((b) => b.textContent?.includes(text));

  it('muestra nombre, descripción, precio e ícono', () => {
    const f = render('AVAILABLE');
    expect(el(f).textContent).toContain('Paleta arcana');
    expect(el(f).textContent).toContain('Cambia el acento.');
    expect(el(f).querySelector('.price')?.getAttribute('aria-label')).toBe('200 monedas');
    expect(el(f).querySelector('app-item-icon svg')).not.toBeNull();
  });
  it('elegir la tarjeta emite choose', () => {
    const f = render('AVAILABLE');
    let chose = 0;
    f.componentInstance.choose.subscribe(() => chose++);
    el(f).querySelector<HTMLButtonElement>('.head')?.click();
    expect(chose).toBe(1);
  });
  it('disponible: "Comprar" emite ask; confirmando muestra "Confirmar · 200" y cancelar', () => {
    const f = render('AVAILABLE');
    let asked = 0;
    f.componentInstance.ask.subscribe(() => asked++);
    btn(f, 'Comprar')?.click();
    expect(asked).toBe(1);
    TestBed.resetTestingModule();
    const c = render('AVAILABLE', { confirming: true });
    let confirmed = 0, cancelled = 0;
    c.componentInstance.confirm.subscribe(() => confirmed++);
    c.componentInstance.cancel.subscribe(() => cancelled++);
    expect(btn(c, 'Confirmar')?.textContent).toContain('Confirmar · 200');
    btn(c, 'Confirmar')?.click();
    btn(c, 'Cancelar')?.click();
    expect([confirmed, cancelled]).toEqual([1, 1]);
  });
  it('una recompensa propia dice "Canjear" y "Confirmar canje · 150"', () => {
    const mine = item({ category: 'CUSTOM', scope: 'USER_CUSTOM', code: null, name: 'Cine', price: 150, effectKey: 'custom' });
    expect(btn(render('AVAILABLE', { item: mine }), 'Canjear')).toBeDefined();
    TestBed.resetTestingModule();
    expect(btn(render('AVAILABLE', { item: mine, confirming: true }), 'Confirmar canje')?.textContent).toContain('Confirmar canje · 150');
  });
  it('sin monedas dice cuántas faltan y no ofrece comprar', () => {
    const f = render('NO_COINS', { coinBalance: 150 });
    expect(el(f).textContent).toContain('Faltan 50');
    expect(btn(f, 'Comprar')).toBeUndefined();
  });
  it('bloqueado por nivel y máximo se explican sin botón', () => {
    expect(el(render('LOCKED')).textContent).toContain('Nivel 2');
    TestBed.resetTestingModule();
    expect(el(render('FULL')).textContent).toContain('Máximo');
  });
  it('tuyo: "Equipar" emite true; equipado: "Quitar" emite false y la tarjeta se marca', () => {
    const owned = render('OWNED');
    let value: boolean | null = null;
    owned.componentInstance.equip.subscribe((v) => (value = v));
    btn(owned, 'Equipar')?.click();
    expect(value).toBe(true);
    TestBed.resetTestingModule();
    const on = render('EQUIPPED');
    on.componentInstance.equip.subscribe((v) => (value = v));
    expect(el(on).textContent).toContain('Equipado');
    expect(el(on).querySelector('.card')?.classList.contains('equipped')).toBe(true);
    btn(on, 'Quitar')?.click();
    expect(value).toBe(false);
  });
});
