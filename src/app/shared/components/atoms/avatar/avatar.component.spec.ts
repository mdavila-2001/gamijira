import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { AvatarComponent } from './avatar.component';

describe('AvatarComponent', () => {
  let component: AvatarComponent;
  let fixture: ComponentFixture<AvatarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AvatarComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(AvatarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('Given two words, When initials evaluated, Then returns two capitalized letters', () => {
    fixture.componentRef.setInput('name', 'Juan Pérez');
    fixture.detectChanges();

    expect(component.initials).toBe('JP');
  });

  it('Given single word, When initials evaluated, Then returns first two letters', () => {
    fixture.componentRef.setInput('name', 'Admin');
    fixture.detectChanges();

    expect(component.initials).toBe('AD');
  });
});

