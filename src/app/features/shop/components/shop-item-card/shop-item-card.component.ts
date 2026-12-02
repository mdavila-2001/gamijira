import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { ShopItem } from '../../../../core/models/shop.model';
import { IconComponent } from '../../../../shared/components/atoms/icon/icon.component';
import { ItemStatus } from '../../shop.utils';
import { ItemIconComponent } from '../item-icon/item-icon.component';

/** Tarjeta de un artículo: ícono, nombre, precio y su acción. La compra se confirma en la propia tarjeta. */
@Component({
  selector: 'app-shop-item-card',
  standalone: true,
  imports: [ItemIconComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <article class="card" [class.selected]="selected" [class.equipped]="status === 'EQUIPPED'" [attr.data-testid]="'shop-row-' + (item.code ?? item.id)">
      <button type="button" class="head" (click)="choose.emit()" [attr.aria-pressed]="selected">
        <app-item-icon [category]="item.category" [effectKey]="item.effectKey" [size]="40" />
        <span class="text">
          <span class="name">{{ item.name }}</span>
          <span class="desc">{{ item.description || 'Recompensa propia' }}</span>
        </span>
      </button>

      <div class="foot">
        <span class="price num" [attr.aria-label]="item.price + ' monedas'"><app-icon name="coins" [size]="14" />{{ item.price }}</span>

        @switch (status) {
          @case ('AVAILABLE') {
            @if (confirming) {
              <span class="actions">
                <button type="button" class="btn primary" [disabled]="busy" (click)="confirm.emit()" data-testid="card-confirm">
                  {{ item.category === 'CUSTOM' ? 'Confirmar canje' : 'Confirmar' }} · {{ item.price }}
                </button>
                <button type="button" class="btn ghost" (click)="cancel.emit()">Cancelar</button>
              </span>
            } @else {
              <button type="button" class="btn primary" (click)="ask.emit()" data-testid="card-buy">
                {{ item.category === 'CUSTOM' ? 'Canjear' : 'Comprar' }}
              </button>
            }
          }
          @case ('NO_COINS') { <span class="tag"><app-icon name="lock" [size]="12" /> Faltan {{ item.price - coinBalance }}</span> }
          @case ('LOCKED') { <span class="tag"><app-icon name="lock" [size]="12" /> Nivel {{ item.minLevel }}</span> }
          @case ('FULL') { <span class="tag">Máximo</span> }
          @case ('OWNED') { <button type="button" class="btn primary" [disabled]="busy" (click)="equip.emit(true)">Equipar</button> }
          @case ('EQUIPPED') {
            <span class="actions">
              <span class="tag ok"><app-icon name="check" [size]="12" /> Equipado</span>
              <button type="button" class="btn ghost" [disabled]="busy" (click)="equip.emit(false)">Quitar</button>
            </span>
          }
        }
      </div>
    </article>
  `,
  styles: [
    `
      .card { display: flex; flex-direction: column; gap: var(--space-3); padding: var(--space-3); border: 2px solid var(--border-pixel); border-radius: var(--radius-md); background: var(--bg-surface); transition: border-color var(--dur-fast) var(--ease); }
      .card.selected { border-color: var(--accent); }
      .card.equipped { border-color: var(--success); }
      .head { display: flex; gap: var(--space-3); align-items: flex-start; padding: 0; border: 0; background: transparent; color: inherit; font: inherit; text-align: left; cursor: pointer; min-height: 44px; }
      .head:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
      .text { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
      .name { font-size: var(--text-sm); font-weight: 600; color: var(--text-primary); }
      .desc { font-size: var(--text-xs); line-height: 1.4; color: var(--text-secondary); }
      .foot { display: flex; align-items: center; justify-content: space-between; gap: var(--space-2); flex-wrap: wrap; padding-top: var(--space-2); border-top: 1px solid var(--border-subtle); }
      .price { display: inline-flex; align-items: center; gap: var(--space-1); color: var(--coin); font-size: var(--text-sm); font-weight: 600; }
      .actions { display: inline-flex; align-items: center; gap: var(--space-2); flex-wrap: wrap; }
      .btn { min-height: 36px; padding: 0 var(--space-3); border: 1px solid var(--border-default); border-radius: var(--radius-md); background: var(--bg-elevated); color: var(--text-primary); font: inherit; font-size: var(--text-xs); font-weight: 600; cursor: pointer; transition: background-color var(--dur-fast) var(--ease); }
      .btn:hover:not(:disabled) { background: var(--bg-hover); }
      .btn:focus-visible { outline: 2px solid var(--accent); outline-offset: 1px; }
      .btn:disabled { opacity: 0.5; cursor: not-allowed; }
      .btn.primary { background: var(--accent); border-color: var(--accent); color: var(--text-on-accent); }
      .btn.primary:hover:not(:disabled) { background: var(--accent-hover); }
      .btn.ghost { background: transparent; border-color: transparent; color: var(--text-secondary); }
      .tag { display: inline-flex; align-items: center; gap: var(--space-1); font-size: var(--text-xs); color: var(--text-secondary); }
      .tag.ok { color: var(--success); }
    `,
  ],
})
export class ShopItemCardComponent {
  @Input({ required: true }) item!: ShopItem;
  @Input() status: ItemStatus = 'AVAILABLE';
  @Input() selected = false;
  @Input() confirming = false;
  @Input() busy = false;
  @Input() coinBalance = 0;
  @Output() choose = new EventEmitter<void>();
  @Output() ask = new EventEmitter<void>();
  @Output() confirm = new EventEmitter<void>();
  @Output() cancel = new EventEmitter<void>();
  @Output() equip = new EventEmitter<boolean>();
}
