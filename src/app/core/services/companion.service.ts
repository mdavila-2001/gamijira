import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { CompanionSummary, FocusCompletion, FocusSession, RestDayResult } from '../models/companion.model';

@Injectable({ providedIn: 'root' })
export class CompanionService {
  private readonly http = inject(HttpClient);

  getCompanion(): Observable<CompanionSummary> {
    return this.http.get<CompanionSummary>('/api/v1/me/companion');
  }

  startFocus(minutes: number): Observable<FocusSession> {
    return this.http.post<FocusSession>('/api/v1/focus', { minutes });
  }

  getFocus(id: string): Observable<FocusSession> {
    return this.http.get<FocusSession>(`/api/v1/focus/${id}`);
  }

  completeFocus(id: string): Observable<FocusCompletion> {
    return this.http.post<FocusCompletion>(`/api/v1/focus/${id}/complete`, {});
  }

  abandonFocus(id: string): Observable<FocusSession> {
    return this.http.post<FocusSession>(`/api/v1/focus/${id}/abandon`, {});
  }

  scheduleRestDay(): Observable<RestDayResult> {
    return this.http.post<RestDayResult>('/api/v1/me/rest-day', {});
  }
}
