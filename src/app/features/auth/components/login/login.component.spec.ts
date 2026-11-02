import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { AuthActions } from '../../state/auth.actions';
import { LoginComponent } from './login.component';

describe('LoginComponent', () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;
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
      imports: [LoginComponent],
      providers: [
        provideRouter([]),
        { provide: Store, useValue: storeMock },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              queryParamMap: {
                get: (key: string) => (key === 'registered' ? 'false' : null),
              },
            },
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should initialize login form with empty values and invalid state', () => {
    expect(component.loginForm.valid).toBe(false);
    expect(component.loginForm.get('email')?.value).toBe('');
    expect(component.loginForm.get('password')?.value).toBe('');
  });

  it('should dispatch AuthActions.login when valid form is submitted', () => {
    component.loginForm.setValue({
      email: 'user@example.com',
      password: 'mypassword',
    });

    component.onSubmit();

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      AuthActions.login({
        payload: {
          email: 'user@example.com',
          password: 'mypassword',
        },
      })
    );
  });

  it('should not dispatch AuthActions.login if form is invalid', () => {
    component.loginForm.setValue({
      email: 'invalid-email',
      password: '',
    });

    component.onSubmit();

    expect(storeMock.dispatch).not.toHaveBeenCalled();
    expect(component.loginForm.touched).toBe(true);
  });
});

