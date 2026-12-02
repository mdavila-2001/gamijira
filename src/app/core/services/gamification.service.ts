import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { GamificationSettings } from '../models/admin.model';

/** Lectura de las reglas de gamificación; cualquier usuario autenticado puede consultarlas. */
@Injectable({ providedIn: 'root' })
export class GamificationService {
  private readonly http = inject(HttpClient);

  getSettings(): Observable<GamificationSettings> {
    return this.http.get<GamificationSettings>('/api/v1/gamification/settings');
  }
}
