import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AvatarConfig, AvatarView } from '../models/avatar.model';

@Injectable({ providedIn: 'root' })
export class AvatarService {
  private readonly http = inject(HttpClient);

  get(): Observable<AvatarView> {
    return this.http.get<AvatarView>('/api/v1/me/avatar');
  }

  update(patch: Partial<AvatarConfig>): Observable<AvatarView> {
    return this.http.patch<AvatarView>('/api/v1/me/avatar', patch);
  }
}
