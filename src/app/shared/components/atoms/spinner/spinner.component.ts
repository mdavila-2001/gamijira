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
  styles: [`
    .spinner {
      display: inline-block;
      border-radius: 50%;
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
      width: 20px;
      height: 20px;
      border-width: 2.5px;
    }
    .spinner-white {
      border-color: rgba(255, 255, 255, 0.3);
      border-top-color: #FFFFFF;
    }
    .spinner-emerald {
      border-color: rgba(16, 185, 129, 0.3);
      border-top-color: #10B981;
    }
    .spinner-indigo {
      border-color: rgba(99, 102, 241, 0.3);
      border-top-color: #6366F1;
    }
    @keyframes spin {
      to { transform: rotate(360deg); }
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SpinnerComponent {
  @Input() size: 'sm' | 'md' = 'sm';
  @Input() color: 'white' | 'emerald' | 'indigo' = 'white';
}

