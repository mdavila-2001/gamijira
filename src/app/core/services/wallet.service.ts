import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { WalletSummary } from '../models/wallet.model';

@Injectable({ providedIn: 'root' })
export class WalletService {
  private readonly http = inject(HttpClient);

  getWallet(limit = 20): Observable<WalletSummary> {
    return this.http.get<WalletSummary>('/api/v1/me/wallet', {
      params: new HttpParams().set('limit', limit),
    });
  }
}
