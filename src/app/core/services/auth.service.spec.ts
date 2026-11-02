import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { AuthResponse, LoginPayload, RegisterPayload } from '../models/auth.model';
import { User } from '../models/user.model';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let httpTesting: HttpTestingController;

  const mockUser: User = {
    id: '1',
    email: 'test@example.com',
    username: 'testuser',
    firstName: 'Juan',
    middleName: null,
    paternalSurname: 'Pérez',
    maternalSurname: null,
    systemRole: 'USER',
    totalXp: 0,
    currentLevel: 1,
    currentStreak: 0,
  };

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        AuthService,
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(AuthService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
    localStorage.clear();
  });

  it('should send POST to /api/v1/auth/login on login', () => {
    const payload: LoginPayload = { email: 'test@example.com', password: 'password123' };
    const mockResponse: AuthResponse = { accessToken: 'token-abc', user: mockUser };

    service.login(payload).subscribe((res) => {
      expect(res).toEqual(mockResponse);
    });

    const req = httpTesting.expectOne('/api/v1/auth/login');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(payload);
    req.flush(mockResponse);
  });

  it('should send POST to /api/v1/auth/register on register', () => {
    const payload: RegisterPayload = {
      email: 'test@example.com',
      username: 'testuser',
      password: 'password123',
      firstName: 'Juan',
      paternalSurname: 'Pérez',
    };

    service.register(payload).subscribe((res) => {
      expect(res).toEqual(mockUser);
    });

    const req = httpTesting.expectOne('/api/v1/auth/register');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(payload);
    req.flush(mockUser);
  });

  it('should store and retrieve session from localStorage', () => {
    service.setStoredSession('token-123', mockUser);
    expect(service.getStoredToken()).toBe('token-123');
    expect(service.getStoredUser()).toEqual(mockUser);

    service.clearStoredSession();
    expect(service.getStoredToken()).toBeNull();
    expect(service.getStoredUser()).toBeNull();
  });
});

