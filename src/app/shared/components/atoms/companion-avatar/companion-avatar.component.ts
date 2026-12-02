import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { CompanionMood } from '../../../../core/models/companion.model';
import { kiboRects, MOOD_LABELS } from './kibo.utils';

/** Kibo en pixel art. Presentacional puro: cambia de ánimo, nunca se anima solo. */
@Component({
  selector: 'app-companion-avatar',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg viewBox="0 0 16 16" [attr.width]="size()" [attr.height]="size()" shape-rendering="crispEdges" role="img" [attr.aria-label]="label()">
      @for (r of rects(); track $index) {
        <rect [attr.x]="r.x" [attr.y]="r.y" width="1" height="1" [attr.fill]="r.fill" />
      }
    </svg>
  `,
  styles: [
    `
      :host { display: inline-flex; line-height: 0; flex-shrink: 0; }
      svg { image-rendering: pixelated; }
    `,
  ],
})
export class CompanionAvatarComponent {
  readonly mood = input<CompanionMood>('CALM');
  readonly size = input<32 | 48 | 64 | 120>(48);

  protected readonly rects = computed(() => kiboRects(this.mood()));
  protected readonly label = computed(() => `Kibo, ${MOOD_LABELS[this.mood()]}`);
}
