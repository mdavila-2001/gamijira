import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

@Component({
  selector: 'app-spinner',
  standalone: true,
  imports: [CommonModule],
  template: `
    <span
      class="spinner"
      [class.spinner-sm]="size === 'sm'"
      [class.spinner-md]="size === 'md'"
      [class.spinner-white]="color === 'white'"
      [class.spinner-emerald]="color === 'emerald'"
      [class.spinner-indigo]="color === 'indigo'"
      role="status"
      aria-label="Cargando"
    ></span>
  `,
  styles: [
    `
      .spinner {
        display: inline-block;
        border-radius: var(--radius-full);
        border-style: solid;
        animation: spin 0.6s linear infinite;
        box-sizing: border-box;
        vertical-align: middle;
      }
      .spinner-sm {
        width: 14px;
        height: 14px;
        border-width: 2px;
      }
      .spinner-md {
        width: 18px;
        height: 18px;
        border-width: 2px;
      }
      .spinner-white {
        border-color: var(--border-strong);
        border-top-color: var(--text-on-accent);
      }
      .spinner-emerald {
        border-color: var(--success-border);
        border-top-color: var(--success);
      }
      .spinner-indigo {
        border-color: var(--accent-border);
        border-top-color: var(--accent);
      }
      @keyframes spin {
        to {
          transform: rotate(360deg);
        }
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SpinnerComponent {
  @Input() size: 'sm' | 'md' = 'sm';
  @Input() color: 'white' | 'emerald' | 'indigo' = 'white';
}
