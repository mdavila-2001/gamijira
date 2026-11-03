import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { KpiStatCardComponent } from './kpi-stat-card.component';

describe('KpiStatCardComponent', () => {
  let component: KpiStatCardComponent;
  let fixture: ComponentFixture<KpiStatCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [KpiStatCardComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(KpiStatCardComponent);
    component = fixture.componentInstance;
  });

  it('Given title and value inputs, When rendered, Then displays the title and formatted value', () => {
    component.title = 'Tareas Cumplidas';
    component.value = '15 / 30';
    component.subtitle = '50% del total';
    component.statusColor = 'emerald';
    component.iconName = 'check';

    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.kpi-title')?.textContent?.trim()).toBe(
      'Tareas Cumplidas'
    );
    expect(compiled.querySelector('.kpi-value')?.textContent?.trim()).toBe(
      '15 / 30'
    );
    expect(compiled.querySelector('.kpi-subtitle')?.textContent?.trim()).toBe(
      '50% del total'
    );
  });
});

