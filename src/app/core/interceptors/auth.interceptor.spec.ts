import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { describe, expect, it, vi } from 'vitest';
import { AuthActions } from '../../features/auth/state/auth.actions';
import { AuthService } from '../services/auth.service';
import { authInterceptor } from './auth.interceptor';

describe('authInterceptor', () => {
  let httpClient: HttpClient;
  let httpTesting: HttpTestingController;
  let authServiceMock: {
    getStoredToken: ReturnType<typeof vi.fn>;
  };
  let storeMock: {
    dispatch: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    authServiceMock = {
      getStoredToken: vi.fn(),
    };

    storeMock = {
      dispatch: vi.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
        { provide: AuthService, useValue: authServiceMock },
        { provide: Store, useValue: storeMock },
      ],
    });

    httpClient = TestBed.inject(HttpClient);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('Given token is stored, When request is made to /api/ endpoint, Then Authorization header with Bearer token is attached', () => {
    authServiceMock.getStoredToken.mockReturnValue('mock-jwt-xyz');

    httpClient.get('/api/v1/projects').subscribe();

    const req = httpTesting.expectOne('/api/v1/projects');
    expect(req.request.headers.has('Authorization')).toBe(true);
    expect(req.request.headers.get('Authorization')).toBe('Bearer mock-jwt-xyz');
    req.flush([]);
  });

  it('Given request is made to non-api endpoint, When token exists, Then Authorization header is NOT attached', () => {
    authServiceMock.getStoredToken.mockReturnValue('mock-jwt-xyz');

    httpClient.get('/assets/i18n/en.json').subscribe();

    const req = httpTesting.expectOne('/assets/i18n/en.json');
    expect(req.request.headers.has('Authorization')).toBe(false);
    req.flush({});
  });

  it('Given request fails with 401 Unauthorized on non-auth endpoint, When error is intercepted, Then it dispatches AuthActions.logout', () => {
    authServiceMock.getStoredToken.mockReturnValue('mock-jwt-xyz');

    httpClient.get('/api/v1/projects').subscribe({
      next: () => {
        throw new Error('Should not succeed');
      },
      error: (err) => {
        expect(err.status).toBe(401);
      },
    });

    const req = httpTesting.expectOne('/api/v1/projects');
    req.flush('Unauthorized', { status: 401, statusText: 'Unauthorized' });

    expect(storeMock.dispatch).toHaveBeenCalledWith(AuthActions.logout());
  });

  it('Given 401 on /api/v1/auth/login, When error is intercepted, Then it does NOT dispatch AuthActions.logout', () => {
    httpClient.post('/api/v1/auth/login', {}).subscribe({
      next: () => {
        throw new Error('Should not succeed');
      },
      error: (err) => {
        expect(err.status).toBe(401);
      },
    });

    const req = httpTesting.expectOne('/api/v1/auth/login');
    req.flush('Bad credentials', { status: 401, statusText: 'Unauthorized' });

    expect(storeMock.dispatch).not.toHaveBeenCalledWith(AuthActions.logout());
  });
});

