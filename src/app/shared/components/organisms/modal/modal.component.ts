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
  styles: [`
    .modal-backdrop {
      position: fixed;
      inset: 0;
      background-color: rgba(15, 23, 42, 0.8);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 1rem;
      z-index: 50;
      box-sizing: border-box;
    }
    .modal-dialog {
      width: 100%;
      background-color: #1E293B;
      border: 1px solid #334155;
      border-radius: 8px;
      padding: 1.75rem;
      box-sizing: border-box;
    }
    .modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1.25rem;
    }
    .modal-title {
      margin: 0;
      font-size: 1.25rem;
      font-weight: 600;
      color: #F8FAFC;
      letter-spacing: -0.01em;
    }
    .btn-close {
      background: transparent;
      border: none;
      color: #94A3B8;
      cursor: pointer;
      padding: 0.375rem;
      border-radius: 4px;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: color 0.15s, background-color 0.15s;
    }
    .btn-close:hover:not(:disabled) {
      color: #F8FAFC;
      background-color: #334155;
    }
    .btn-close:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
    .close-icon {
      width: 20px;
      height: 20px;
    }
    .modal-body {
      box-sizing: border-box;
    }
  `],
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

