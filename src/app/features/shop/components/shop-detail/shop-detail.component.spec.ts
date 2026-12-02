import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { ShopItem } from '../../../../core/models/shop.model';
import { ShopDetailComponent } from './shop-detail.component';

describe('ShopDetailComponent', () => {
  const item = (over: Partial<ShopItem> = {}): ShopItem => ({
    id: 'a', code: 'A', name: 'Paleta arcana', description: 'Cambia el acento.', category: 'PALETTE', price: 200, minLevel: 2, maxStock: 1, effectKey: 'arcane', scope: 'SYSTEM', ...over,
  });
  function render(it: ShopItem | null, opts: Partial<{ quantity: number; confirmingDelete: boolean }> = {}): ComponentFixture<ShopDetailComponent> {
    const f = TestBed.configureTestingModule({ imports: [ShopDetailComponent] }).createComponent(ShopDetailComponent);
    f.componentRef.setInput('item', it);
    f.componentRef.setInput('quantity', opts.quantity ?? 0);
    f.componentRef.setInput('confirmingDelete', opts.confirmingDelete ?? false);
    f.detectChanges();
    return f;
  }
  const el = (f: ComponentFixture<ShopDetailComponent>) => f.nativeElement as HTMLElement;

  it('sin artículo invita a elegir uno', () => {
    expect(el(render(null)).textContent).toContain('Elige un artículo');
  });
  it('una paleta muestra el probador con su data-palette y el precio', () => {
    const f = render(item());
    expect(el(f).querySelector('[data-testid="shop-tryout"]')?.getAttribute('data-palette')).toBe('arcane');
    expect(el(f).textContent).toContain('200');
    expect(el(f).textContent).toContain('Nivel mínimo');
  });
  it('un título muestra su vista previa y no hay probador de paleta', () => {
    const f = render(item({ category: 'TITLE', name: 'Cronista del equipo', effectKey: 'title' }));
    expect(el(f).querySelector('[data-testid="shop-title-preview"]')?.textContent).toContain('Cronista del equipo');
    expect(el(f).querySelector('[data-testid="shop-tryout"]')).toBeNull();
  });
  it('un consumible muestra cuántas unidades hay en la mochila', () => {
    expect(el(render(item({ category: 'CONSUMABLE', maxStock: 3 }), { quantity: 2 })).textContent).toContain('2 / 3');
  });
  it('no tiene botones de compra: eso vive en la tarjeta', () => {
    expect(el(render(item())).querySelector('button')).toBeNull();
  });

  describe('recompensa propia', () => {
    const mine = item({ category: 'CUSTOM', scope: 'USER_CUSTOM', code: null, name: 'Tarde de cine', price: 150, effectKey: 'custom', description: '' });
    it('aclara que la cumple la persona, sin nivel mínimo ni probador', () => {
      const f = render(mine);
      expect(el(f).textContent).toContain('recompensa real');
      expect(el(f).textContent).not.toContain('Nivel mínimo');
      expect(el(f).querySelector('[data-testid="shop-tryout"]')).toBeNull();
    });
    it('eliminar pide confirmación en línea', () => {
      const f = render(mine);
      let asked = 0;
      f.componentInstance.askDelete.subscribe(() => asked++);
      el(f).querySelector<HTMLButtonElement>('button')?.click();
      expect(asked).toBe(1);
      TestBed.resetTestingModule();
      expect(el(render(mine, { confirmingDelete: true })).textContent).toContain('Confirmar eliminación');
    });
    it('un artículo del sistema no ofrece eliminar', () => {
      expect(el(render(item())).textContent).not.toContain('Eliminar');
    });
  });
});
