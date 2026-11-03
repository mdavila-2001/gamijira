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
  styles: [`
    .progress-track {
      width: 100%;
      background-color: #0F172A;
      border-radius: 3px;
      overflow: hidden;
      box-sizing: border-box;
    }
    .progress-fill {
      height: 100%;
      border-radius: 3px;
      transition: width 0.3s ease;
    }
    .fill-emerald {
      background-color: #10B981;
    }
    .fill-indigo {
      background-color: #6366F1;
    }
    .fill-amber {
      background-color: #F59E0B;
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProgressBarComponent {
  @Input() value = 0;
  @Input() color: 'emerald' | 'indigo' | 'amber' = 'emerald';
  @Input() height = '6px';

  get clampedValue(): number {
    return Math.min(100, Math.max(0, Math.round(this.value)));
  }
}

