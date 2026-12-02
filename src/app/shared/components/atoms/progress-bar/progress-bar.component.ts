import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

@Component({
  selector: 'app-progress-bar',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div
      class="progress-track"
      [style.height]="height"
      role="progressbar"
      [attr.aria-valuenow]="clampedValue"
      aria-valuemin="0"
      aria-valuemax="100"
    >
      <div
        class="progress-fill"
        [class.fill-emerald]="color === 'emerald'"
        [class.fill-indigo]="color === 'indigo'"
        [class.fill-amber]="color === 'amber'"
        [style.width.%]="clampedValue"
      ></div>
    </div>
  `,
  styles: [
    `
      .progress-track {
        width: 100%;
        background-color: var(--bg-active);
        border-radius: var(--radius-sm);
        overflow: hidden;
        box-sizing: border-box;
      }
      .progress-track {
        position: relative;
      }
      /* Ranuras duras encima: la barra se lee en bloques, como la vida de un juego clásico. */
      .progress-track::after {
        content: '';
        position: absolute;
        inset: 0;
        pointer-events: none;
        background-image: repeating-linear-gradient(90deg, transparent 0 6px, var(--bg-surface) 6px 8px);
      }
      .progress-fill {
        height: 100%;
        border-radius: var(--radius-sm);
        transition: width var(--dur-base) var(--ease);
      }
      .fill-emerald {
        background-color: var(--success);
      }
      .fill-indigo {
        background-color: var(--accent);
      }
      .fill-amber {
        background-color: var(--accent);
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProgressBarComponent {
  @Input() value = 0;
  @Input() color: 'emerald' | 'indigo' | 'amber' = 'emerald';
  @Input() height = '4px';

  get clampedValue(): number {
    return Math.min(100, Math.max(0, Math.round(this.value)));
  }
}
