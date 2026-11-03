import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output,
} from '@angular/core';
import { ButtonComponent } from '../../atoms/button/button.component';

export type EmptyStateIcon = 'folder' | 'checklist' | 'done';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  imports: [CommonModule, ButtonComponent],
  template: `
    <div class="empty-state">
      <div class="empty-icon-wrap" [class.icon-done]="icon === 'done'">
        @switch (icon) {
          @case ('checklist') {
            <svg class="empty-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
            </svg>
          }
          @case ('done') {
            <svg class="empty-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M5 13l4 4L19 7" />
            </svg>
          }
          @default {
            <svg class="empty-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
            </svg>
          }
        }
      </div>

      <h3 class="empty-title">{{ title }}</h3>
      <p class="empty-desc">{{ description }}</p>

      @if (actionLabel) {
        <app-button variant="primary" size="md" (clicked)="actionClick.emit()">
          {{ actionLabel }}
        </app-button>
      }
    </div>
  `,
  styles: [`
    .empty-state {
      border: 2px dashed #334155;
      border-radius: 8px;
      background-color: #1E293B;
      padding: 3rem 1.5rem;
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      box-sizing: border-box;
      width: 100%;
    }
    .empty-icon-wrap {
      width: 52px;
      height: 52px;
      border-radius: 50%;
      background-color: #0F172A;
      border: 1px solid #334155;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 1rem;
    }
    .empty-icon-wrap.icon-done {
      background-color: #064E3B;
      border-color: #059669;
    }
    .empty-icon {
      width: 26px;
      height: 26px;
      color: #818CF8;
    }
    .icon-done .empty-icon {
      color: #34D399;
    }
    .empty-title {
      margin: 0 0 0.375rem 0;
      font-size: 1.125rem;
      font-weight: 600;
      color: #F8FAFC;
    }
    .empty-desc {
      margin: 0 0 1.25rem 0;
      font-size: 0.8125rem;
      color: #94A3B8;
      max-width: 440px;
      line-height: 1.45;
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmptyStateComponent {
  @Input({ required: true }) title!: string;
  @Input({ required: true }) description!: string;
  @Input() actionLabel?: string;
  @Input() icon: EmptyStateIcon = 'folder';

  @Output() actionClick = new EventEmitter<void>();
}

