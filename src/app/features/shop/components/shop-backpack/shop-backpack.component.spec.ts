import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { ShopItem } from '../../../../core/models/shop.model';
import { ShopBackpackComponent } from './shop-backpack.component';

describe('ShopBackpackComponent', () => {
  const item = (code: string, category: ShopItem['category'], name: string): ShopItem => ({
    id: code, code, name, description: '', category, price: 10, minLevel: 1, maxStock: 3, effectKey: 'x', scope: 'SYSTEM',
  });
  function render(entries: { item: ShopItem; quantity: number; equipped: boolean }[]): HTMLElement {
    const f = TestBed.configureTestingModule({ imports: [ShopBackpackComponent] }).createComponent(ShopBackpackComponent);
    f.componentRef.setInput('entries', entries);
    f.detectChanges();
    return f.nativeElement as HTMLElement;
  }
  it('vacía invita a comprar', () => {
    expect(render([]).textContent).toContain('Aún no tienes nada');
  });
  it('los consumibles muestran su cantidad y los cosméticos su estado', () => {
    const el = render([
      { item: item('STREAK_FREEZE', 'CONSUMABLE', 'Congelador de racha'), quantity: 2, equipped: false },
      { item: item('PALETTE_ARCANE', 'PALETTE', 'Paleta arcana'), quantity: 1, equipped: true },
      { item: item('TITLE_X', 'TITLE', 'Cronista'), quantity: 1, equipped: false },
    ]);
    expect(el.querySelector('[data-testid="pack-STREAK_FREEZE"]')?.textContent).toContain('x2');
    expect(el.querySelector('[data-testid="pack-PALETTE_ARCANE"]')?.textContent).toContain('Equipado');
    expect(el.querySelector('[data-testid="pack-TITLE_X"]')?.textContent).toContain('Tuyo');
  });
});
