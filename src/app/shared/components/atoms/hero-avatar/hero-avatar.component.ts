import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { AvatarLoadout, DEFAULT_AVATAR_CONFIG } from '../../../../core/models/avatar.model';
import { heroRects } from './hero.utils';

const EMPTY: AvatarLoadout = { ...DEFAULT_AVATAR_CONFIG, headgear: null, eyewear: null, frame: null };

/** Avatar del jugador, un solo SVG con capas planas (cuerpo, cabeza, cabello, visor, sombrero, marco). Presentacional puro. */
@Component({
  selector: 'app-hero-avatar',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg viewBox="0 0 16 16" [attr.width]="size()" [attr.height]="size()" shape-rendering="crispEdges" role="img" [attr.aria-label]="label()">
      <rect width="16" height="16" fill="var(--bg-elevated, #1c1c28)" />
      @for (r of rects(); track $index) {
        <rect [attr.x]="r.x" [attr.y]="r.y" width="1" height="1" [attr.fill]="r.fill" />
      }
    </svg>
  `,
  styles: [':host { display: inline-flex; line-height: 0; flex-shrink: 0; } svg { image-rendering: pixelated; }'],
})
export class HeroAvatarComponent {
  readonly loadout = input<AvatarLoadout | null>(null);
  readonly size = input<32 | 64 | 120>(64);
  readonly name = input('');

  protected readonly rects = computed(() => heroRects(this.loadout() ?? EMPTY));
  protected readonly label = computed(() => {
    const l = this.loadout() ?? EMPTY;
    const extras = [l.headgear && 'sombrero', l.eyewear && 'visor', l.frame && 'marco'].filter(Boolean);
    const base = this.name() ? `Avatar de ${this.name()}` : 'Avatar';
    return extras.length ? `${base} con ${extras.join(', ')}` : base;
  });
}
