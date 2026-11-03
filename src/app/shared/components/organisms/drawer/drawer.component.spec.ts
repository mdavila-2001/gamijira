import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { DrawerComponent } from './drawer.component';

describe('DrawerComponent', () => {
  let component: DrawerComponent;
  let fixture: ComponentFixture<DrawerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DrawerComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DrawerComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('isOpen', true);
    fixture.componentRef.setInput('title', 'Test Drawer');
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

