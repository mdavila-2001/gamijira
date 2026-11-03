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
  styles: [`
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      border-radius: 6px;
      font-family: inherit;
      font-weight: 600;
      cursor: pointer;
      white-space: nowrap;
      transition: background-color 0.15s ease-in-out, border-color 0.15s ease-in-out, opacity 0.15s;
      box-sizing: border-box;
      outline: none;
    }
    .btn:disabled {
      opacity: 0.55;
      cursor: not-allowed;
    }
    .btn-full {
      width: 100%;
    }
    /* Sizes */
    .btn-sm {
      font-size: 0.75rem;
      padding: 0.35rem 0.75rem;
    }
    .btn-md {
      font-size: 0.875rem;
      padding: 0.625rem 1.15rem;
    }
    .btn-lg {
      font-size: 1rem;
      padding: 0.75rem 1.5rem;
    }
    /* Variants */
    .btn-primary {
      background-color: #6366F1;
      border: 1px solid #6366F1;
      color: #FFFFFF;
    }
    .btn-primary:hover:not(:disabled) {
      background-color: #4F46E5;
    }
    .btn-secondary {
      background-color: transparent;
      border: 1px solid #334155;
      color: #E2E8F0;
    }
    .btn-secondary:hover:not(:disabled) {
      background-color: #334155;
      border-color: #475569;
    }
    .btn-outline {
      background-color: transparent;
      border: 1px solid #6366F1;
      color: #818CF8;
    }
    .btn-outline:hover:not(:disabled) {
      background-color: rgba(99, 102, 241, 0.12);
    }
    .btn-danger {
      background-color: #DC2626;
      border: 1px solid #DC2626;
      color: #FFFFFF;
    }
    .btn-danger:hover:not(:disabled) {
      background-color: #B91C1C;
    }
    .btn-ghost {
      background-color: transparent;
      border: 1px solid transparent;
      color: #94A3B8;
    }
    .btn-ghost:hover:not(:disabled) {
      background-color: #334155;
      color: #F8FAFC;
    }
  `],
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

