import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { ButtonComponent } from './button.component';

describe('ButtonComponent', () => {
  let component: ButtonComponent;
  let fixture: ComponentFixture<ButtonComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ButtonComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ButtonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('Given normal button, When clicked, Then clicked event is emitted', () => {
    let clicked = false;
    component.clicked.subscribe(() => (clicked = true));

    const btn: HTMLButtonElement = fixture.nativeElement.querySelector('button');
    btn.click();

    expect(clicked).toBe(true);
  });

  it('Given disabled or loading button, When clicked, Then clicked event is NOT emitted', () => {
    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();

    let clicked = false;
    component.clicked.subscribe(() => (clicked = true));

    const btn: HTMLButtonElement = fixture.nativeElement.querySelector('button');
    btn.click();
    expect(clicked).toBe(false);

    fixture.componentRef.setInput('disabled', false);
    fixture.componentRef.setInput('isLoading', true);
    fixture.detectChanges();

    btn.click();
    expect(clicked).toBe(false);
  });
});

