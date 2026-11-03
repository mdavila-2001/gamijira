import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { ProgressBarComponent } from './progress-bar.component';

describe('ProgressBarComponent', () => {
  let component: ProgressBarComponent;
  let fixture: ComponentFixture<ProgressBarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProgressBarComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ProgressBarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('Given value, When rendered, Then clampedValue bounds to 0-100', () => {
    fixture.componentRef.setInput('value', 75);
    fixture.detectChanges();
    expect(component.clampedValue).toBe(75);

    fixture.componentRef.setInput('value', 150);
    fixture.detectChanges();
    expect(component.clampedValue).toBe(100);

    fixture.componentRef.setInput('value', -10);
    fixture.detectChanges();
    expect(component.clampedValue).toBe(0);
  });
});

