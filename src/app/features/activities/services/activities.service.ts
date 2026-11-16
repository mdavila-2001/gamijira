import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import {
  ActivityItem,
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
    return this.http
      .get<ActivityItem[]>(
        `${this.baseUrl}/projects/${projectId}/activities/today${query}`
      )
      .pipe(
        map((items) =>
          items.map((item) => ({
            ...item,
            projectId: item.projectId ?? projectId,
          }))
        )
      );
  }

  getMyDailyActivities(date?: string): Observable<ActivityItem[]> {
    const query = date ? `?date=${encodeURIComponent(date)}` : '';
    return this.http.get<ActivityItem[]>(`${this.baseUrl}/activities/my-daily${query}`);
  }

  createActivity(payload: CreateActivityPayload): Observable<ActivityItem> {
    return this.http
      .post<ActivityItem & { id?: string }>(
        `${this.baseUrl}/projects/${payload.projectId}/activities`,
        payload
      )
      .pipe(
        map((res) => {
          if (res.activityId) {
            return res;
          }
          const { id, ...rest } = res;
          return {
            ...rest,
            activityId: id ?? '',
            projectId: res.projectId ?? payload.projectId,
            executionDate:
              res.executionDate ??
              payload.dueDate ??
              new Date().toISOString().split('T')[0],
            status: res.status ?? 'PENDING',
            xpEarned: res.xpEarned ?? 0,
          };
        })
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

