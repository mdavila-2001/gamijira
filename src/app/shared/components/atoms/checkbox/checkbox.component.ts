import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output,
} from '@angular/core';
import { SpinnerComponent } from '../spinner/spinner.component';

@Component({
  selector: 'app-checkbox',
  standalone: true,
  imports: [CommonModule, SpinnerComponent],
  template: `
    <button
      type="button"
      class="checkbox"
      [class.checked]="checked"
      [class.loading]="loading"
      [disabled]="disabled || loading"
      [attr.aria-label]="ariaLabel || (checked ? 'Marcado' : 'Desmarcado')"
      (click)="onClick()"
    >
      @if (loading) {
        <app-spinner size="sm" color="emerald" />
      } @else if (checked) {
        <svg class="check-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7" />
        </svg>
      }
    </button>
  `,
  styles: [`
    .checkbox {
      width: 24px;
      height: 24px;
      flex-shrink: 0;
      background-color: #0F172A;
      border: 1px solid #475569;
      border-radius: 4px;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 0;
      color: #FFFFFF;
      transition: all 0.15s ease-in-out;
      outline: none;
    }
    .checkbox:hover:not(:disabled) {
      border-color: #10B981;
    }
    .checkbox.checked {
      background-color: #10B981;
      border-color: #10B981;
    }
    .checkbox:disabled:not(.checked) {
      opacity: 0.5;
      cursor: not-allowed;
    }
    .check-icon {
      width: 14px;
      height: 14px;
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CheckboxComponent {
  @Input() checked = false;
  @Input() loading = false;
  @Input() disabled = false;
  @Input() ariaLabel?: string;

  @Output() toggled = new EventEmitter<boolean>();

  onClick(): void {
    if (!this.disabled && !this.loading) {
      this.toggled.emit(!this.checked);
    }
  }
}

