import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { InventoryEntry, PurchaseResult, ShopSnapshot } from '../models/shop.model';

@Injectable({ providedIn: 'root' })
export class ShopService {
  private readonly http = inject(HttpClient);

  getShop(): Observable<ShopSnapshot> {
    return this.http.get<ShopSnapshot>('/api/v1/shop');
  }

  purchase(itemId: string): Observable<PurchaseResult> {
    return this.http.post<PurchaseResult>('/api/v1/shop/purchase', { itemId });
  }

  equip(itemId: string, equipped: boolean): Observable<InventoryEntry[]> {
    return this.http.post<InventoryEntry[]>('/api/v1/shop/equip', { itemId, equipped });
  }
}
