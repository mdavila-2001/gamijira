import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output,
} from '@angular/core';
import { ButtonComponent } from '../../atoms/button/button.component';
import { IconComponent, IconName } from '../../atoms/icon/icon.component';

export type EmptyStateIcon = 'folder' | 'checklist' | 'done';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  imports: [CommonModule, ButtonComponent, IconComponent],
  template: `
    <div class="empty-state">
      <div class="empty-icon-wrap" [class.icon-done]="icon === 'done'">
        <app-icon [name]="resolvedIconName" [size]="18" />
      </div>

      <h3 class="empty-title">{{ title }}</h3>
      <p class="empty-desc">{{ description }}</p>

      @if (actionLabel) {
        <app-button variant="primary" size="sm" (clicked)="actionClick.emit()">
          {{ actionLabel }}
        </app-button>
      }
    </div>
  `,
  styles: [
    `
      .empty-state {
        border: 1px solid var(--border-subtle);
        border-radius: var(--radius-lg);
        background-color: var(--bg-surface);
        padding: var(--space-8) var(--space-5);
        text-align: center;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        box-sizing: border-box;
        width: 100%;
      }
      .empty-icon-wrap {
        width: 36px;
        height: 36px;
        border-radius: var(--radius-md);
        background-color: var(--bg-elevated);
        border: 1px solid var(--border-default);
        color: var(--text-secondary);
        display: flex;
        align-items: center;
        justify-content: center;
        margin-bottom: var(--space-3);
      }
      .empty-icon-wrap.icon-done {
        background-color: var(--success-subtle);
        border-color: var(--success-border);
        color: var(--success);
      }
      .empty-title {
        margin: 0 0 var(--space-1) 0;
        font-size: var(--text-md);
        font-weight: 500;
        color: var(--text-primary);
      }
      .empty-desc {
        margin: 0 0 var(--space-4) 0;
        font-size: var(--text-xs);
        color: var(--text-secondary);
        max-width: 400px;
        line-height: var(--leading-xs);
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmptyStateComponent {
  @Input({ required: true }) title!: string;
  @Input({ required: true }) description!: string;
  @Input() actionLabel?: string;
  @Input() icon: EmptyStateIcon = 'folder';

  @Output() actionClick = new EventEmitter<void>();

  get resolvedIconName(): IconName {
    if (this.icon === 'checklist') return 'check-square';
    if (this.icon === 'done') return 'check';
    return 'folder';
  }
}
