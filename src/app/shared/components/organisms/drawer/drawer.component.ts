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
  styles: [`
    .drawer-backdrop {
      position: fixed;
      inset: 0;
      background-color: rgba(15, 23, 42, 0.8);
      display: flex;
      justify-content: flex-end;
      z-index: 100;
      box-sizing: border-box;
    }
    .drawer-panel {
      height: 100vh;
      background-color: #1E293B;
      border-left: 1px solid #334155;
      display: flex;
      flex-direction: column;
      box-sizing: border-box;
      overflow-y: auto;
    }
    .drawer-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      padding: 1.5rem 1.5rem 1rem 1.5rem;
      border-bottom: 1px solid #334155;
      gap: 1rem;
    }
    .drawer-title {
      margin: 0 0 0.25rem 0;
      font-size: 1.25rem;
      font-weight: 700;
      color: #F8FAFC;
      letter-spacing: -0.01em;
    }
    .drawer-subtitle {
      margin: 0;
      font-size: 0.8125rem;
      color: #94A3B8;
      line-height: 1.4;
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
      transition: all 0.15s ease-in-out;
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
    .drawer-body {
      display: flex;
      flex-direction: column;
      flex: 1;
      box-sizing: border-box;
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DrawerComponent {
  @Input() isOpen = false;
  @Input() title = '';
  @Input() subtitle?: string;
  @Input() width = '440px';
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

