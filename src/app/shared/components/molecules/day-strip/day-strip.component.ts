import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { buildDayOptions, DayOption } from '../../../../core/utils/date.utils';

/** Tira de días: hoy y los próximos días que se pueden adelantar. Presentacional pura. */
@Component({
  selector: 'app-day-strip',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="strip" role="group" aria-label="Elegir día" data-testid="day-strip">
      @for (day of days; track day.iso) {
        <button
          type="button"
          class="day"
          [class.today]="$first"
          [attr.aria-pressed]="day.iso === selected"
          [attr.data-testid]="'day-' + day.iso"
          [attr.aria-label]="day.label + ', ' + day.detail"
          (click)="day.iso !== selected && selectDate.emit(day.iso)"
        >
          <span class="label">{{ day.label }}</span>
          <span class="detail num">{{ day.detail }}</span>
        </button>
      }
    </div>
  `,
  styles: [
    `
      .strip {
        display: flex;
        gap: 2px;
        padding: 2px;
        overflow-x: auto;
        background-color: var(--bg-surface);
        border: 1px solid var(--border-default);
        border-radius: var(--radius-md);
        scrollbar-width: thin;
      }
      .day {
        flex: 1 0 auto;
        min-width: 56px;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 1px;
        padding: var(--space-1) var(--space-2);
        border: none;
        border-radius: var(--radius-sm);
        background: transparent;
        color: var(--text-secondary);
        cursor: pointer;
        font: inherit;
      }
      .day:hover { color: var(--text-primary); }
      .day[aria-pressed='true'] { background-color: var(--bg-active); color: var(--text-primary); }
      .day:focus-visible { outline: 2px solid var(--accent); outline-offset: 1px; }
      .label { font-size: var(--text-xs); font-weight: 600; }
      .detail { font-size: var(--text-2xs); color: var(--text-secondary); }
      .today .label { color: var(--accent-text); }
    `,
  ],
})
export class DayStripComponent {
  private dayOptions: DayOption[] = [];
  private builtFor = '';

  /** Día elegido (YYYY-MM-DD, UTC). */
  @Input({ required: true }) selected!: string;
  /** Hoy (YYYY-MM-DD, UTC): primer día de la tira. */
  @Input({ required: true }) today!: string;
  @Output() selectDate = new EventEmitter<string>();

  protected get days(): DayOption[] {
    if (this.builtFor !== this.today) {
      this.dayOptions = buildDayOptions(this.today);
      this.builtFor = this.today;
    }
    return this.dayOptions;
  }
}
