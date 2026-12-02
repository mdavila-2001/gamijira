import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { CustomRewardFormComponent } from './custom-reward-form.component';

describe('CustomRewardFormComponent', () => {
  function render(): ComponentFixture<CustomRewardFormComponent> {
    const f = TestBed.configureTestingModule({ imports: [CustomRewardFormComponent] }).createComponent(CustomRewardFormComponent);
    f.detectChanges();
    return f;
  }
  const el = (f: ComponentFixture<CustomRewardFormComponent>) => f.nativeElement as HTMLElement;
  function fill(f: ComponentFixture<CustomRewardFormComponent>, title: string, price: string): void {
    const title$ = el(f).querySelector<HTMLInputElement>('input[name=title]')!;
    const price$ = el(f).querySelector<HTMLInputElement>('input[name=price]')!;
    title$.value = title;
    title$.dispatchEvent(new Event('input'));
    price$.value = price;
    price$.dispatchEvent(new Event('input'));
    f.detectChanges();
  }
  const submit = (f: ComponentFixture<CustomRewardFormComponent>) => {
    el(f).querySelector('form')!.dispatchEvent(new Event('submit'));
    f.detectChanges();
  };

  it('no muestra errores hasta que se intenta enviar', () => {
    expect(el(render()).querySelector('[role=alert]')).toBeNull();
  });
  it('enviar un formulario inválido muestra el motivo y no emite', () => {
    const f = render();
    let emitted = 0;
    f.componentInstance.create.subscribe(() => emitted++);
    fill(f, 'ab', '10');
    submit(f);
    expect(el(f).querySelector('[role=alert]')?.textContent).toContain('entre 3 y 80');
    expect(emitted).toBe(0);
  });
  it('precio fuera de rango muestra el motivo del precio', () => {
    const f = render();
    fill(f, 'Tarde de cine', '5001');
    submit(f);
    expect(el(f).querySelector('[role=alert]')?.textContent).toContain('entre 20 y 5000');
  });
  it('un formulario válido emite el título recortado y el precio como número', () => {
    const f = render();
    let payload: unknown = null;
    f.componentInstance.create.subscribe((p) => (payload = p));
    fill(f, '  Tarde de cine ', '150');
    submit(f);
    expect(payload).toEqual({ title: 'Tarde de cine', price: 150 });
  });
  it('cancelar emite cancel', () => {
    const f = render();
    let cancelled = 0;
    f.componentInstance.cancel.subscribe(() => cancelled++);
    [...el(f).querySelectorAll<HTMLButtonElement>('button')].find((b) => b.textContent?.includes('Cancelar'))?.click();
    expect(cancelled).toBe(1);
  });
});
