import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { BadgeComponent } from './badge.component';

describe('BadgeComponent', () => {
  let component: BadgeComponent;
  let fixture: ComponentFixture<BadgeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BadgeComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(BadgeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('Given variant, When rendered, Then appropriate CSS class is present', () => {
    fixture.componentRef.setInput('variant', 'emerald');
    fixture.detectChanges();

    const spanEl: HTMLElement = fixture.nativeElement.querySelector('.badge');
    expect(spanEl.classList.contains('badge-emerald')).toBe(true);
  });
});

