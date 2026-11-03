import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output,
} from '@angular/core';

export type AlertVariant = 'error' | 'success' | 'warning' | 'info';

@Component({
  selector: 'app-alert',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div
      class="alert"
      [class.alert-error]="variant === 'error'"
      [class.alert-success]="variant === 'success'"
      [class.alert-warning]="variant === 'warning'"
      [class.alert-info]="variant === 'info'"
      role="alert"
    >
      <div class="alert-icon-wrap">
        @switch (variant) {
          @case ('error') {
            <svg class="alert-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
          @case ('success') {
            <svg class="alert-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
            </svg>
          }
          @case ('warning') {
            <svg class="alert-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          }
          @default {
            <svg class="alert-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        }
      </div>

      <div class="alert-body">
        <ng-content></ng-content>
      </div>

      @if (dismissible) {
        <button type="button" class="btn-dismiss" (click)="dismiss.emit()" aria-label="Cerrar alerta">
          <svg class="dismiss-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      }
    </div>
  `,
  styles: [`
    .alert {
      display: flex;
      align-items: flex-start;
      gap: 0.75rem;
      padding: 0.75rem 1rem;
      border-radius: 6px;
      font-size: 0.875rem;
      line-height: 1.45;
      box-sizing: border-box;
      margin-bottom: 1rem;
    }
    .alert-icon-wrap {
      flex-shrink: 0;
      margin-top: 0.125rem;
    }
    .alert-icon {
      width: 18px;
      height: 18px;
    }
    .alert-body {
      flex: 1;
    }
    .btn-dismiss {
      background: transparent;
      border: none;
      color: inherit;
      opacity: 0.7;
      cursor: pointer;
      padding: 0;
      display: flex;
      align-items: center;
      transition: opacity 0.15s;
    }
    .btn-dismiss:hover {
      opacity: 1;
    }
    .dismiss-icon {
      width: 16px;
      height: 16px;
    }
    .alert-error {
      background-color: #450A0A;
      border: 1px solid #DC2626;
      color: #FECACA;
    }
    .alert-success {
      background-color: #064E3B;
      border: 1px solid #059669;
      color: #A7F3D0;
    }
    .alert-warning {
      background-color: #451A03;
      border: 1px solid #D97706;
      color: #FDE68A;
    }
    .alert-info {
      background-color: #082F49;
      border: 1px solid #0284C7;
      color: #BAE6FD;
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AlertComponent {
  @Input() variant: AlertVariant = 'error';
  @Input() dismissible = false;
  @Output() dismiss = new EventEmitter<void>();
}

