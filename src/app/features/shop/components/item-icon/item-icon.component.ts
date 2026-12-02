import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { ShopCategory } from '../../../../core/models/shop.model';
import { itemIconRects } from './item-icon.utils';

/** Ícono pixel de un artículo de la tienda. Decorativo: el nombre lo da el texto de al lado. */
@Component({
  selector: 'app-item-icon',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg viewBox="0 0 16 16" [attr.width]="size()" [attr.height]="size()" shape-rendering="crispEdges" aria-hidden="true">
      @for (r of rects(); track $index) {
        <rect [attr.x]="r.x" [attr.y]="r.y" width="1" height="1" [attr.fill]="r.fill" />
      }
    </svg>
  `,
  styles: [':host { display: inline-flex; line-height: 0; } svg { image-rendering: pixelated; }'],
})
export class ItemIconComponent {
  readonly category = input.required<ShopCategory>();
  readonly effectKey = input('');
  readonly size = input<32 | 40 | 48>(40);
  protected readonly rects = computed(() => itemIconRects(this.category(), this.effectKey()));
}
