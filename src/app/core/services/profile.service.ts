import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ProfileSummary } from '../models/profile.model';

@Injectable({ providedIn: 'root' })
export class ProfileService {
  private readonly http = inject(HttpClient);

  getSummary(): Observable<ProfileSummary> {
    return this.http.get<ProfileSummary>('/api/v1/me/profile-summary');
  }
}
