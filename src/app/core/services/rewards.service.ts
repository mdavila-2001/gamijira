import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ContractToday, ContractView } from '../models/contract.model';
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

  getContractToday(): Observable<ContractToday> {
    return this.http.get<ContractToday>('/api/v1/me/contract/today');
  }

  createContract(stakeCoins: number): Observable<{ contract: ContractView; coinBalance: number }> {
    return this.http.post<{ contract: ContractView; coinBalance: number }>('/api/v1/me/contract', { stakeCoins });
  }

  claimContract(): Observable<ClaimResult> {
    return this.http.post<ClaimResult>('/api/v1/me/contract/today/claim', {});
  }
}
