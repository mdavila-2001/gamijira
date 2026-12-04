import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { DayStripComponent } from './day-strip.component';

describe('DayStripComponent', () => {
  const render = (selected = '2026-12-04') => {
    const fixture = TestBed.configureTestingModule({ imports: [DayStripComponent] }).createComponent(DayStripComponent);
    fixture.componentRef.setInput('today', '2026-12-04');
    fixture.componentRef.setInput('selected', selected);
    fixture.detectChanges();
    return fixture;
  };
  const buttons = (f: ReturnType<typeof render>) =>
    Array.from((f.nativeElement as HTMLElement).querySelectorAll<HTMLButtonElement>('button'));

  it('muestra hoy y los 7 días siguientes, con el elegido marcado', () => {
    const f = render('2026-12-06');
    const all = buttons(f);
    expect(all).toHaveLength(8);
    expect(all[0].textContent).toContain('Hoy');
    expect(all[1].textContent).toContain('Mañana');
    expect(all[2].getAttribute('aria-pressed')).toBe('true');
    expect(all[0].getAttribute('aria-pressed')).toBe('false');
  });

  it('avisa el día elegido, pero no si se toca el que ya está elegido', () => {
    const f = render();
    const emitted: string[] = [];
    f.componentInstance.selectDate.subscribe((d) => emitted.push(d));
    buttons(f)[0].click();
    buttons(f)[3].click();
    expect(emitted).toEqual(['2026-12-07']);
  });
});
