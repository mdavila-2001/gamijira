import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { ShopItem } from '../../../../core/models/shop.model';
import { ButtonComponent } from '../../../../shared/components/atoms/button/button.component';
import { IconComponent } from '../../../../shared/components/atoms/icon/icon.component';
import { ItemIconComponent } from '../item-icon/item-icon.component';

/** Detalle y probador del artículo elegido. Presentacional puro: las compras se hacen en la tarjeta. */
@Component({
  selector: 'app-shop-detail',
  standalone: true,
  imports: [ButtonComponent, IconComponent, ItemIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (item) {
      <section class="detail" data-testid="shop-detail" aria-live="polite">
        <header class="head">
          <app-item-icon [category]="item.category" [effectKey]="item.effectKey" [size]="48" />
          <h2 class="detail-title">{{ item.name }}</h2>
        </header>
        @if (item.description) {
          <p class="detail-desc">{{ item.description }}</p>
        }

        @if (item.category === 'PALETTE') {
          <!-- Probador: la paleta se aplica solo a esta muestra, no a toda la app. -->
          <div class="tryout" [attr.data-palette]="item.effectKey" data-testid="shop-tryout" aria-label="Vista previa de la paleta">
            <span class="tryout-btn">Botón principal</span>
            <span class="tryout-bar"><span class="tryout-fill"></span></span>
            <span class="tryout-text">Texto de acento</span>
          </div>
        }
        @if (item.category === 'TITLE') {
          <p class="preview" data-testid="shop-title-preview">Así se verá: <strong>{{ item.name }}</strong></p>
        }
        @if (item.category === 'CUSTOM') {
          <p class="preview">Es una recompensa real que tú te das. Al canjearla se descuentan las monedas y la cumples tú.</p>
        }

        <dl class="facts num">
          <div><dt>Precio</dt><dd><app-icon name="coins" [size]="14" /> {{ item.price }}</dd></div>
          @if (item.category !== 'CUSTOM') {
            <div><dt>Nivel mínimo</dt><dd>{{ item.minLevel }}</dd></div>
          }
          @if (item.category === 'CONSUMABLE') {
            <div><dt>En tu mochila</dt><dd>{{ quantity }} / {{ item.maxStock }}</dd></div>
          }
        </dl>

        @if (item.scope === 'USER_CUSTOM') {
          <div class="delete">
            @if (confirmingDelete) {
              <app-button variant="danger" size="sm" [disabled]="busy" (clicked)="confirmDelete.emit()">Confirmar eliminación</app-button>
              <app-button variant="ghost" size="sm" (clicked)="cancelDelete.emit()">Cancelar</app-button>
            } @else {
              <app-button variant="ghost" size="sm" (clicked)="askDelete.emit()">Eliminar recompensa</app-button>
            }
          </div>
        }
      </section>
    } @else {
      <p class="empty">Elige un artículo para ver su detalle.</p>
    }
  `,
  styles: [
    `
      .detail { display: flex; flex-direction: column; gap: var(--space-3); padding: var(--space-4); border: 2px solid var(--border-pixel); border-radius: var(--radius-md); background: var(--bg-surface); }
      .head { display: flex; align-items: center; gap: var(--space-3); }
      .detail-title { margin: 0; font-size: var(--text-lg); font-weight: 600; color: var(--text-primary); }
      .detail-desc { margin: 0; font-size: var(--text-sm); color: var(--text-secondary); }
      .facts { display: grid; gap: var(--space-2); margin: 0; }
      .facts div { display: flex; justify-content: space-between; font-size: var(--text-sm); }
      .facts dt { color: var(--text-secondary); }
      .facts dd { margin: 0; display: inline-flex; align-items: center; gap: var(--space-1); color: var(--text-primary); }
      .empty { margin: 0; padding: var(--space-4); font-size: var(--text-sm); color: var(--text-secondary); }
      .tryout { display: flex; align-items: center; gap: var(--space-3); flex-wrap: wrap; padding: var(--space-3); border: 1px solid var(--border-pixel); border-radius: var(--radius-md); background: var(--bg-app); }
      .tryout-btn { padding: 6px var(--space-3); border-radius: var(--radius-md); background: var(--accent); color: var(--text-on-accent); font-size: var(--text-sm); font-weight: 600; }
      .tryout-bar { width: 96px; height: 6px; border-radius: 999px; background: var(--bg-active); overflow: hidden; }
      .tryout-fill { display: block; width: 62%; height: 100%; background: var(--accent); }
      .tryout-text { font-size: var(--text-sm); color: var(--accent-text); }
      .preview { margin: 0; font-size: var(--text-sm); color: var(--text-secondary); }
      .preview strong { color: var(--accent-text); font-weight: 600; }
      .delete { display: flex; gap: var(--space-2); padding-top: var(--space-2); border-top: 1px solid var(--border-subtle); }
    `,
  ],
})
export class ShopDetailComponent {
  @Input() item: ShopItem | null = null;
  @Input() quantity = 0;
  @Input() busy = false;
  @Input() confirmingDelete = false;
  @Output() askDelete = new EventEmitter<void>();
  @Output() confirmDelete = new EventEmitter<void>();
  @Output() cancelDelete = new EventEmitter<void>();
}
