import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { todayUtc } from '../../../core/utils/date.utils';
import {
  ActivityItem,
  ActivityStatusResponse,
  CompletionResponse,
  CreateActivityPayload,
  MovableStatus,
  ProjectActivityItem,
  UpdateActivityPayload,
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

  getProjectActivities(projectId: string): Observable<ProjectActivityItem[]> {
    return this.http.get<ProjectActivityItem[]>(
      `${this.baseUrl}/projects/${projectId}/activities`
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
              todayUtc(),
            status: res.status ?? 'PENDING',
            xpEarned: res.xpEarned ?? 0,
          };
        })
      );
  }

  updateActivity(
    projectId: string,
    activityId: string,
    payload: UpdateActivityPayload
  ): Observable<ActivityItem> {
    return this.http
      .patch<ActivityItem & { id?: string }>(
        `${this.baseUrl}/projects/${projectId}/activities/${activityId}`,
        payload
      )
      .pipe(
        map((res) => {
          if (res.activityId) {
            return {
              ...res,
              projectId: res.projectId ?? projectId,
            };
          }
          const { id, ...rest } = res;
          return {
            ...rest,
            activityId: id ?? activityId,
            projectId: res.projectId ?? projectId,
            executionDate:
              res.executionDate ??
              payload.dueDate ??
              todayUtc(),
            status: res.status ?? 'PENDING',
            xpEarned: res.xpEarned ?? 0,
          };
        })
      );
  }

  updateActivityStatus(
    projectId: string,
    activityId: string,
    status: MovableStatus,
    executionDate?: string
  ): Observable<ActivityStatusResponse> {
    const body = executionDate ? { status, executionDate } : { status };
    return this.http.patch<ActivityStatusResponse>(
      `${this.baseUrl}/projects/${projectId}/activities/${activityId}/status`,
      body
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

