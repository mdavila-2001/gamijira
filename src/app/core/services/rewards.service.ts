import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { BossView, ClaimResult, QuestView } from '../models/rewards.model';

@Injectable({ providedIn: 'root' })
export class RewardsService {
  private readonly http = inject(HttpClient);

  getBoss(projectId: string): Observable<BossView> {
    return this.http.get<BossView>(`/api/v1/projects/${projectId}/boss`);
  }

  claimBoss(projectId: string): Observable<ClaimResult> {
    return this.http.post<ClaimResult>(`/api/v1/projects/${projectId}/boss/claim`, {});
  }

  getQuests(): Observable<QuestView[]> {
    return this.http.get<QuestView[]>('/api/v1/quests/today');
  }

  claimQuest(code: string): Observable<ClaimResult> {
    return this.http.post<ClaimResult>(`/api/v1/quests/${code}/claim`, {});
  }
}
