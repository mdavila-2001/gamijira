import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  HostListener,
  Input,
  Output,
} from '@angular/core';

@Component({
  selector: 'app-modal',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (isOpen) {
      <div class="modal-backdrop" (click)="onBackdropClick($event)">
        <div
          class="modal-dialog"
          [style.max-width]="maxWidth"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-title"
        >
          <div class="modal-header">
            <h2 id="modal-title" class="modal-title">{{ title }}</h2>
            <button
              type="button"
              (click)="onClose()"
              class="btn-close"
              aria-label="Cerrar modal"
              [disabled]="isSubmitting"
            >
              <svg class="close-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div class="modal-body">
            <ng-content></ng-content>
          </div>
        </div>
      </div>
    }
  `,
  styles: [
    `
      .modal-backdrop {
        position: fixed;
        inset: 0;
        background-color: var(--backdrop-bg);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: var(--space-4);
        z-index: 50;
        box-sizing: border-box;
      }
      .modal-dialog {
        width: 100%;
        background-color: var(--bg-elevated);
        border: 1px solid var(--border-default);
        border-radius: var(--radius-lg);
        box-shadow: var(--shadow-overlay);
        padding: var(--space-5);
        box-sizing: border-box;
      }
      .modal-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding-bottom: var(--space-3);
        margin-bottom: var(--space-4);
        border-bottom: 1px solid var(--border-subtle);
      }
      .modal-title {
        margin: 0;
        font-size: var(--text-lg);
        line-height: var(--leading-lg);
        font-weight: 600;
        color: var(--text-primary);
      }
      .btn-close {
        background: transparent;
        border: 1px solid transparent;
        color: var(--text-tertiary);
        cursor: pointer;
        width: var(--control-sm);
        height: var(--control-sm);
        border-radius: var(--radius-sm);
        display: inline-flex;
        align-items: center;
        justify-content: center;
        transition:
          color var(--dur-fast) var(--ease),
          background-color var(--dur-fast) var(--ease);
      }
      .btn-close:hover:not(:disabled) {
        color: var(--text-primary);
        background-color: var(--bg-hover);
      }
      .btn-close:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
      .close-icon {
        width: 16px;
        height: 16px;
      }
      .modal-body {
        box-sizing: border-box;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ModalComponent {
  @Input() isOpen = false;
  @Input() title = '';
  @Input() maxWidth = '520px';
  @Input() isSubmitting = false;

  @Output() close = new EventEmitter<void>();

  @HostListener('window:keydown.escape')
  onEscape(): void {
    if (this.isOpen && !this.isSubmitting) {
      this.onClose();
    }
  }

  onClose(): void {
    this.close.emit();
  }

  onBackdropClick(event: MouseEvent): void {
    if ((event.target as HTMLElement).classList.contains('modal-backdrop')) {
      this.onClose();
    }
  }
}
