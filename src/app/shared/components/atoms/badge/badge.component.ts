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
  styles: [
    `
      .badge {
        display: inline-flex;
        align-items: center;
        gap: var(--space-1);
        border-radius: var(--radius-sm);
        font-weight: 500;
        white-space: nowrap;
        line-height: var(--leading-xs);
      }
      .badge-sm {
        font-size: var(--text-2xs);
        padding: 1px var(--space-2);
      }
      .badge-md {
        font-size: var(--text-xs);
        padding: 2px var(--space-2);
      }
      .badge-indigo {
        background-color: var(--accent-subtle);
        color: var(--accent-text);
        border: 1px solid var(--accent-border);
      }
      .badge-emerald {
        background-color: var(--success-subtle);
        color: var(--success);
        border: 1px solid var(--success-border);
      }
      .badge-amber {
        background-color: var(--warning-subtle);
        color: var(--warning);
        border: 1px solid var(--warning-border);
      }
      .badge-sky {
        background-color: var(--info-subtle);
        color: var(--info);
        border: 1px solid var(--info-border);
      }
      .badge-slate {
        background-color: var(--bg-active);
        color: var(--text-secondary);
        border: 1px solid var(--border-default);
      }
      .badge-rose {
        background-color: var(--danger-subtle);
        color: var(--danger);
        border: 1px solid var(--danger-border);
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BadgeComponent {
  @Input() variant: BadgeVariant = 'slate';
  @Input() size: 'sm' | 'md' = 'sm';
}
