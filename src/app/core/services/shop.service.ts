import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { InventoryEntry, PurchaseResult, ShopItem, ShopSnapshot } from '../models/shop.model';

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

  createCustomReward(title: string, price: number): Observable<ShopItem> {
    return this.http.post<ShopItem>('/api/v1/shop/custom-rewards', { title, price });
  }

  deleteCustomReward(itemId: string): Observable<void> {
    return this.http.delete<void>(`/api/v1/shop/custom-rewards/${itemId}`);
  }
}
