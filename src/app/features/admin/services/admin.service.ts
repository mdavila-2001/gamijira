import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import {
  AdminActivity,
  AdminStats,
  AdminUser,
  GamificationSettings,
} from '../../../core/models/admin.model';
import { SystemRole } from '../../../core/models/user.model';

@Injectable({ providedIn: 'root' })
export class AdminService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = '/api/v1/admin';

  getUsers(search = ''): Observable<AdminUser[]> {
    return this.http.get<AdminUser[]>(`${this.baseUrl}/users`, { params: this.searchParams(search) });
  }

  adjustXp(userId: string, delta: number, reason: string): Observable<AdminUser> {
    return this.http.post<AdminUser>(`${this.baseUrl}/users/${userId}/xp`, { delta, reason });
  }

  setRole(userId: string, systemRole: SystemRole): Observable<AdminUser> {
    return this.http.patch<AdminUser>(`${this.baseUrl}/users/${userId}/role`, { systemRole });
  }

  getActivities(search = ''): Observable<AdminActivity[]> {
    return this.http.get<AdminActivity[]>(`${this.baseUrl}/activities`, {
      params: this.searchParams(search),
    });
  }

  updateActivityXp(activityId: string, xpReward: number): Observable<AdminActivity> {
    return this.http.patch<AdminActivity>(`${this.baseUrl}/activities/${activityId}`, { xpReward });
  }

  getSettings(): Observable<GamificationSettings> {
    return this.http.get<GamificationSettings>(`${this.baseUrl}/gamification`);
  }

  saveSettings(settings: GamificationSettings): Observable<GamificationSettings> {
    return this.http.put<GamificationSettings>(`${this.baseUrl}/gamification`, settings);
  }

  getStats(): Observable<AdminStats> {
    return this.http.get<AdminStats>(`${this.baseUrl}/stats`);
  }

  private searchParams(search: string): HttpParams {
    const term = search.trim();
    return term ? new HttpParams().set('search', term) : new HttpParams();
  }
}
