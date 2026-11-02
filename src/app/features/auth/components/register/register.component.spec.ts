import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { AuthActions } from '../../state/auth.actions';
import { RegisterComponent } from './register.component';

describe('RegisterComponent', () => {
  let component: RegisterComponent;
  let fixture: ComponentFixture<RegisterComponent>;
  let storeMock: {
    select: ReturnType<typeof vi.fn>;
    dispatch: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    storeMock = {
      select: vi.fn().mockReturnValue(of(false)),
      dispatch: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [RegisterComponent],
      providers: [
        provideRouter([]),
        { provide: Store, useValue: storeMock },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(RegisterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should initialize form as invalid', () => {
    expect(component.registerForm.valid).toBe(false);
  });

  it('should invalidate if password and confirmPassword do not match', () => {
    component.registerForm.patchValue({
      firstName: 'Juan',
      paternalSurname: 'Pérez',
      username: 'juanperez',
      email: 'juan@example.com',
      password: 'password123',
      confirmPassword: 'differentpassword',
    });

    expect(component.registerForm.hasError('passwordMismatch')).toBe(true);
    expect(component.registerForm.valid).toBe(false);
  });

  it('should dispatch AuthActions.register when valid form is submitted', () => {
    component.registerForm.setValue({
      firstName: 'Juan',
      middleName: '',
      paternalSurname: 'Pérez',
      maternalSurname: '',
      username: 'juanperez',
      email: 'juan@example.com',
      password: 'password123',
      confirmPassword: 'password123',
    });

    expect(component.registerForm.valid).toBe(true);
    component.onSubmit();

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      AuthActions.register({
        payload: {
          firstName: 'Juan',
          middleName: null,
          paternalSurname: 'Pérez',
          maternalSurname: null,
          username: 'juanperez',
          email: 'juan@example.com',
          password: 'password123',
        },
      })
    );
  });
});

