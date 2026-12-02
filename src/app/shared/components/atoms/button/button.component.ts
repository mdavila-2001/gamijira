import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output,
} from '@angular/core';
import { SpinnerComponent } from '../spinner/spinner.component';

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'outline'
  | 'danger'
  | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';

@Component({
  selector: 'app-button',
  standalone: true,
  imports: [CommonModule, SpinnerComponent],
  template: `
    <button
      [type]="type"
      [disabled]="disabled || isLoading"
      class="btn"
      [class.btn-primary]="variant === 'primary'"
      [class.btn-secondary]="variant === 'secondary'"
      [class.btn-outline]="variant === 'outline'"
      [class.btn-danger]="variant === 'danger'"
      [class.btn-ghost]="variant === 'ghost'"
      [class.btn-sm]="size === 'sm'"
      [class.btn-md]="size === 'md'"
      [class.btn-lg]="size === 'lg'"
      [class.btn-full]="fullWidth"
      (click)="onClick($event)"
    >
      @if (isLoading) {
        <app-spinner size="sm" [color]="variant === 'outline' ? 'indigo' : 'white'" />
      }
      <ng-content></ng-content>
    </button>
  `,
  styles: [
    `
      .btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: var(--space-2);
        border-radius: var(--radius-md);
        font-family: inherit;
        font-weight: 500;
        cursor: pointer;
        white-space: nowrap;
        transition:
          background-color var(--dur-fast) var(--ease),
          border-color var(--dur-fast) var(--ease),
          color var(--dur-fast) var(--ease),
          opacity var(--dur-fast) var(--ease),
          transform var(--dur-fast) var(--ease);
        box-sizing: border-box;
      }
      /* Relieve de 8 bits: un escalón oscuro debajo que se hunde al pulsar (solo transform: barato e interrumpible). */
      .btn:not(.btn-ghost) {
        box-shadow: 0 2px 0 0 rgba(0, 0, 0, 0.55);
      }
      .btn:active:not(:disabled) {
        transform: translateY(2px);
        box-shadow: none;
      }
      .btn:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
      .btn-full {
        width: 100%;
      }
      .btn-sm {
        height: var(--control-sm);
        font-size: var(--text-xs);
        padding: 0 var(--space-3);
      }
      .btn-md {
        height: var(--control-md);
        font-size: var(--text-sm);
        padding: 0 var(--space-3);
      }
      .btn-lg {
        height: var(--control-lg);
        font-size: var(--text-md);
        padding: 0 var(--space-4);
      }
      .btn-primary {
        background-color: var(--accent);
        border: 1px solid var(--accent);
        color: var(--text-on-accent);
      }
      .btn-primary:hover:not(:disabled) {
        background-color: var(--accent-hover);
        border-color: var(--accent-hover);
      }
      .btn-secondary {
        background-color: var(--bg-surface);
        border: 1px solid var(--border-default);
        color: var(--text-primary);
      }
      .btn-secondary:hover:not(:disabled) {
        background-color: var(--bg-hover);
        border-color: var(--border-strong);
      }
      .btn-outline {
        background-color: transparent;
        border: 1px solid var(--border-default);
        color: var(--text-secondary);
      }
      .btn-outline:hover:not(:disabled) {
        background-color: var(--bg-hover);
        border-color: var(--border-strong);
        color: var(--text-primary);
      }
      .btn-danger {
        background-color: var(--danger);
        border: 1px solid var(--danger);
        color: var(--text-on-accent);
      }
      .btn-danger:hover:not(:disabled) {
        background-color: var(--danger-hover);
        border-color: var(--danger-hover);
      }
      .btn-ghost {
        background-color: transparent;
        border: 1px solid transparent;
        color: var(--text-secondary);
      }
      .btn-ghost:hover:not(:disabled) {
        background-color: var(--bg-hover);
        color: var(--text-primary);
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ButtonComponent {
  @Input() variant: ButtonVariant = 'primary';
  @Input() size: ButtonSize = 'md';
  @Input() type: 'button' | 'submit' | 'reset' = 'button';
  @Input() isLoading = false;
  @Input() disabled = false;
  @Input() fullWidth = false;

  @Output() clicked = new EventEmitter<MouseEvent>();

  onClick(event: MouseEvent): void {
    if (!this.disabled && !this.isLoading) {
      this.clicked.emit(event);
    }
  }
}
