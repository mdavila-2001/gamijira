import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

export type BadgeVariant =
  | 'indigo'
  | 'emerald'
  | 'amber'
  | 'sky'
  | 'slate'
  | 'rose';

@Component({
  selector: 'app-badge',
  standalone: true,
  imports: [CommonModule],
  template: `
    <span
      class="badge"
      [class.badge-indigo]="variant === 'indigo'"
      [class.badge-emerald]="variant === 'emerald'"
      [class.badge-amber]="variant === 'amber'"
      [class.badge-sky]="variant === 'sky'"
      [class.badge-slate]="variant === 'slate'"
      [class.badge-rose]="variant === 'rose'"
      [class.badge-sm]="size === 'sm'"
      [class.badge-md]="size === 'md'"
    >
      <ng-content></ng-content>
    </span>
  `,
  styles: [`
    .badge {
      display: inline-flex;
      align-items: center;
      gap: 0.25rem;
      border-radius: 4px;
      font-weight: 600;
      white-space: nowrap;
      letter-spacing: 0.02em;
    }
    .badge-sm {
      font-size: 0.6875rem;
      padding: 0.15rem 0.5rem;
    }
    .badge-md {
      font-size: 0.75rem;
      padding: 0.25rem 0.65rem;
    }
    .badge-indigo {
      background-color: rgba(99, 102, 241, 0.15);
      color: #818CF8;
      border: 1px solid rgba(99, 102, 241, 0.3);
    }
    .badge-emerald {
      background-color: rgba(16, 185, 129, 0.12);
      color: #34D399;
      border: 1px solid rgba(16, 185, 129, 0.25);
    }
    .badge-amber {
      background-color: rgba(245, 158, 11, 0.12);
      color: #FBBF24;
      border: 1px solid rgba(245, 158, 11, 0.25);
    }
    .badge-sky {
      background-color: #0F172A;
      color: #38BDF8;
      border: 1px solid rgba(56, 189, 248, 0.25);
    }
    .badge-slate {
      background-color: #334155;
      color: #CBD5E1;
      border: 1px solid #475569;
    }
    .badge-rose {
      background-color: rgba(244, 63, 94, 0.12);
      color: #FB7185;
      border: 1px solid rgba(244, 63, 94, 0.25);
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BadgeComponent {
  @Input() variant: BadgeVariant = 'slate';
  @Input() size: 'sm' | 'md' = 'sm';
}

