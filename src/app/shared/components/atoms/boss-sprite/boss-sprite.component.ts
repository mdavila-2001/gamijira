import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { SPRITES, SpriteId } from './sprite-data';
import { spriteRects } from './sprite.utils';

/** Monstruo del Boss en pixel art. Presentacional puro: sin estado ni animación ociosa. */
@Component({
  selector: 'app-boss-sprite',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg
      viewBox="0 0 16 16"
      [attr.width]="size()"
      [attr.height]="size()"
      shape-rendering="crispEdges"
      role="img"
      [attr.aria-label]="label()"
      [class.defeated]="defeated()"
    >
      @for (r of rects(); track $index) {
        <rect [attr.x]="r.x" [attr.y]="r.y" width="1" height="1" [attr.fill]="r.fill" />
      }
    </svg>
  `,
  styles: [
    `
      :host { display: inline-flex; line-height: 0; flex-shrink: 0; }
      svg { image-rendering: pixelated; transition: transform var(--dur-base) var(--ease), opacity var(--dur-base) var(--ease); }
      /* Un solo momento de movimiento: al caer, el monstruo se hunde un poco y se apaga. */
      svg.defeated { transform: translateY(2px) scale(0.94); opacity: 0.4; }
    `,
  ],
})
export class BossSpriteComponent {
  readonly sprite = input.required<SpriteId>();
  readonly size = input<32 | 48 | 64>(48);
  readonly defeated = input(false);

  readonly rects = computed(() => spriteRects(this.sprite()));
  readonly label = computed(() => `${SPRITES[this.sprite()].label}${this.defeated() ? ', derrotado' : ''}`);
}
