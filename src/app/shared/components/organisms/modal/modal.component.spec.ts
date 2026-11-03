import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { ModalComponent } from './modal.component';

describe('ModalComponent', () => {
  let component: ModalComponent;
  let fixture: ComponentFixture<ModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ModalComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ModalComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('isOpen', true);
    fixture.componentRef.setInput('title', 'Test Modal');
    fixture.detectChanges();
  });

  it('Given close button clicked, Then close event is emitted', () => {
    let closed = false;
    component.close.subscribe(() => (closed = true));

    const closeBtn: HTMLButtonElement =
      fixture.nativeElement.querySelector('.btn-close');
    closeBtn.click();

    expect(closed).toBe(true);
  });

  it('Given Escape keypress, Then close event is emitted', () => {
    let closed = false;
    component.close.subscribe(() => (closed = true));

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));

    expect(closed).toBe(true);
  });
});

