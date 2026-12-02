import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { ShopItem } from '../../../../core/models/shop.model';
import { ItemIconComponent } from '../item-icon/item-icon.component';

export interface BackpackEntry {
  item: ShopItem;
  quantity: number;
  equipped: boolean;
}

/** Lo que tienes: consumibles con su cantidad y cosméticos con su estado. Presentacional puro. */
@Component({
  selector: 'app-shop-backpack',
  standalone: true,
  imports: [ItemIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="pack" aria-label="Mochila" data-testid="shop-backpack">
      <h2 class="title">Mochila</h2>
      @if (entries.length === 0) {
        <p class="empty">Aún no tienes nada. Lo que compres aparece aquí.</p>
      } @else {
        <ul class="list" role="list">
          @for (e of entries; track e.item.id) {
            <li class="row" [attr.data-testid]="'pack-' + e.item.code">
              <app-item-icon [category]="e.item.category" [effectKey]="e.item.effectKey" [size]="32" />
              <span class="name">{{ e.item.name }}</span>
              <span class="qty num">
                @if (e.item.category === 'CONSUMABLE') { x{{ e.quantity }} } @else if (e.equipped) { Equipado } @else { Tuyo }
              </span>
            </li>
          }
        </ul>
      }
    </section>
  `,
  styles: [
    `
      .pack { padding: var(--space-3) var(--space-4); border: 2px solid var(--border-pixel); border-radius: var(--radius-md); background: var(--bg-surface); }
      .title { margin: 0 0 var(--space-2); font-size: var(--text-sm); font-weight: 600; color: var(--text-primary); }
      .empty { margin: 0; font-size: var(--text-xs); color: var(--text-secondary); }
      .list { list-style: none; margin: 0; padding: 0; }
      .row { display: flex; align-items: center; gap: var(--space-3); min-height: 44px; }
      .row + .row { border-top: 1px solid var(--border-subtle); }
      .name { flex: 1; min-width: 0; font-size: var(--text-xs); color: var(--text-primary); }
      .qty { font-size: var(--text-xs); color: var(--text-secondary); }
    `,
  ],
})
export class ShopBackpackComponent {
  @Input() entries: readonly BackpackEntry[] = [];
}
