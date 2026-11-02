import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AuthResponse, LoginPayload, RegisterPayload } from '../models/auth.model';
import { User } from '../models/user.model';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = '/api/v1/auth';

  private readonly tokenKey = 'gamijira_auth_token';
  private readonly userKey = 'gamijira_auth_user';

  login(credentials: LoginPayload): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, credentials);
  }

  register(data: RegisterPayload): Observable<User> {
    return this.http.post<User>(`${this.apiUrl}/register`, data);
  }

  getStoredToken(): string | null {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        return localStorage.getItem(this.tokenKey);
      }
    } catch {
      // Ignore security or storage quota errors
    }
    return null;
  }

  getStoredUser(): User | null {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const raw = localStorage.getItem(this.userKey);
        if (raw) {
          return JSON.parse(raw) as User;
        }
      }
    } catch {
      // Ignore parse or access errors
    }
    return null;
  }

  setStoredSession(token: string, user: User): void {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.setItem(this.tokenKey, token);
        localStorage.setItem(this.userKey, JSON.stringify(user));
      }
    } catch {
      // Ignore security or storage quota errors
    }
  }

  clearStoredSession(): void {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.removeItem(this.tokenKey);
        localStorage.removeItem(this.userKey);
      }
    } catch {
      // Ignore security or storage quota errors
    }
  }
}

