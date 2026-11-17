import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import {
  ActivityProgress,
  MemberContribution,
  ProjectSummary,
  ProjectTrends,
} from '../../../core/models/report.model';

@Injectable({ providedIn: 'root' })
export class ReportsService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = '/api/v1/projects';

  public getSummary(projectId: string): Observable<ProjectSummary> {
    return this.http.get<ProjectSummary>(
      `${this.baseUrl}/${projectId}/reports/summary`
    );
  }

  public getTrends(
    projectId: string,
    from: string,
    to: string
  ): Observable<ProjectTrends> {
    const params = new HttpParams().set('from', from).set('to', to);
    return this.http.get<ProjectTrends>(
      `${this.baseUrl}/${projectId}/reports/trends`,
      { params }
    );
  }

  public getMemberContributions(
    projectId: string
  ): Observable<MemberContribution[]> {
    return this.http.get<MemberContribution[]>(
      `${this.baseUrl}/${projectId}/reports/members`
    );
  }

  public getActivityProgress(projectId: string): Observable<ActivityProgress[]> {
    return this.http.get<ActivityProgress[]>(
      `${this.baseUrl}/${projectId}/reports/activities`
    );
  }
}
