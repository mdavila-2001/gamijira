import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { CheckboxComponent } from './checkbox.component';

describe('CheckboxComponent', () => {
  let component: CheckboxComponent;
  let fixture: ComponentFixture<CheckboxComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CheckboxComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CheckboxComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('Given unchecked, When clicked, Then toggled emits true', () => {
    let nextVal: boolean | null = null;
    component.toggled.subscribe((v) => (nextVal = v));

    const btn: HTMLButtonElement = fixture.nativeElement.querySelector('.checkbox');
    btn.click();

    expect(nextVal).toBe(true);
  });
});

