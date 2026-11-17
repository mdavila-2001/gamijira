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
  selector: 'app-drawer',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (isOpen) {
      <div class="drawer-backdrop" (click)="onBackdropClick($event)">
        <div
          class="drawer-panel"
          [style.width]="'min(' + width + ', 100vw)'"
          role="dialog"
          aria-modal="true"
          aria-labelledby="drawer-title"
        >
          <div class="drawer-header">
            <div>
              <h2 id="drawer-title" class="drawer-title">{{ title }}</h2>
              @if (subtitle) {
                <p class="drawer-subtitle">{{ subtitle }}</p>
              }
            </div>
            <button
              type="button"
              (click)="onClose()"
              class="btn-close"
              aria-label="Cerrar panel"
              [disabled]="isSubmitting"
            >
              <svg class="close-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div class="drawer-body">
            <ng-content></ng-content>
          </div>
        </div>
      </div>
    }
  `,
  styles: [
    `
      .drawer-backdrop {
        position: fixed;
        inset: 0;
        background-color: var(--backdrop-bg);
        display: flex;
        justify-content: flex-end;
        z-index: 100;
        box-sizing: border-box;
      }
      .drawer-panel {
        height: 100vh;
        background-color: var(--bg-elevated);
        border-left: 1px solid var(--border-default);
        box-shadow: var(--shadow-overlay);
        display: flex;
        flex-direction: column;
        box-sizing: border-box;
        overflow-y: auto;
      }
      .drawer-header {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        padding: var(--space-4) var(--space-5);
        border-bottom: 1px solid var(--border-subtle);
        gap: var(--space-3);
        position: sticky;
        top: 0;
        background-color: var(--bg-elevated);
        z-index: 2;
      }
      .drawer-title {
        margin: 0 0 2px 0;
        font-size: var(--text-lg);
        line-height: var(--leading-lg);
        font-weight: 600;
        color: var(--text-primary);
      }
      .drawer-subtitle {
        margin: 0;
        font-size: var(--text-xs);
        color: var(--text-secondary);
        line-height: var(--leading-xs);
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
      .drawer-body {
        display: flex;
        flex-direction: column;
        flex: 1;
        box-sizing: border-box;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DrawerComponent {
  @Input() isOpen = false;
  @Input() title = '';
  @Input() subtitle?: string;
  @Input() width = '480px';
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
    if ((event.target as HTMLElement).classList.contains('drawer-backdrop')) {
      this.onClose();
    }
  }
}
