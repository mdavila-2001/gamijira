import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import {
  ActivityItem,
  CompleteActivityPayload,
  CompletionResponse,
  CreateActivityPayload,
} from '../../../core/models/activity.model';

@Injectable({
  providedIn: 'root',
})
export class ActivitiesService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = '/api/v1';

  getTodayActivities(projectId: string, date?: string): Observable<ActivityItem[]> {
    const query = date ? `?date=${encodeURIComponent(date)}` : '';
    return this.http.get<ActivityItem[]>(
      `${this.baseUrl}/projects/${projectId}/activities/today${query}`
    );
  }

  getMyDailyActivities(date?: string): Observable<ActivityItem[]> {
    const query = date ? `?date=${encodeURIComponent(date)}` : '';
    return this.http.get<ActivityItem[]>(`${this.baseUrl}/activities/my-daily${query}`);
  }

  createActivity(payload: CreateActivityPayload): Observable<ActivityItem> {
    return this.http.post<ActivityItem>(
      `${this.baseUrl}/projects/${payload.projectId}/activities`,
      payload
    );
  }

  completeActivity(
    projectId: string,
    activityId: string,
    executionDate?: string
  ): Observable<CompletionResponse> {
    const body = executionDate ? { executionDate } : {};
    return this.http.post<CompletionResponse>(
      `${this.baseUrl}/projects/${projectId}/activities/${activityId}/complete`,
      body
    );
  }
}

