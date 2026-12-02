import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output, signal } from '@angular/core';
import { ButtonComponent } from '../../../../shared/components/atoms/button/button.component';
import {
  CUSTOM_PRICE_MAX,
  CUSTOM_PRICE_MIN,
  CUSTOM_TITLE_MAX,
  validateCustomReward,
} from '../../shop.utils';

/** Formulario en línea para crear una recompensa propia. Presentacional: emite `create`, no hace E/S. */
@Component({
  selector: 'app-custom-reward-form',
  standalone: true,
  imports: [ButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form class="form" (submit)="submit($event)" data-testid="custom-reward-form" novalidate>
      <label class="field">
        <span class="label">Nombre de la recompensa</span>
        <input class="input" type="text" name="title" autocomplete="off" [maxLength]="maxTitle"
               placeholder="Una tarde de cine" [value]="title()" (input)="title.set($any($event.target).value)" />
      </label>
      <label class="field price">
        <span class="label">Precio en monedas</span>
        <input class="input num" type="number" name="price" inputmode="numeric" [min]="minPrice" [max]="maxPrice" step="1"
               placeholder="150" [value]="price() ?? ''" (input)="setPrice($any($event.target).value)" />
      </label>
      @if (touched() && problem()) {
        <p class="problem" role="alert">{{ problem() }}</p>
      }
      <div class="actions">
        <app-button variant="primary" size="md" type="submit" [disabled]="busy">Crear recompensa</app-button>
        <app-button variant="ghost" size="md" (clicked)="cancel.emit()">Cancelar</app-button>
      </div>
    </form>
  `,
  styles: [
    `
      .form { display: grid; grid-template-columns: minmax(0, 2fr) minmax(0, 1fr); gap: var(--space-3); align-items: end; padding: var(--space-4); border: 1px solid var(--border-default); border-radius: var(--radius-lg); background: var(--bg-surface); }
      .field { display: flex; flex-direction: column; gap: var(--space-1); min-width: 0; }
      .label { font-size: var(--text-xs); color: var(--text-secondary); }
      .input { min-height: 40px; padding: 0 var(--space-3); border: 1px solid var(--border-default); border-radius: var(--radius-md); background: var(--bg-app); color: var(--text-primary); font: inherit; font-size: var(--text-sm); }
      .input:focus-visible { outline: 2px solid var(--accent); outline-offset: 1px; }
      .problem { grid-column: 1 / -1; margin: 0; font-size: var(--text-xs); color: var(--danger); }
      .actions { grid-column: 1 / -1; display: flex; gap: var(--space-2); flex-wrap: wrap; }
      @media (max-width: 600px) { .form { grid-template-columns: minmax(0, 1fr); } }
    `,
  ],
})
export class CustomRewardFormComponent {
  @Input() busy = false;
  @Output() create = new EventEmitter<{ title: string; price: number }>();
  @Output() cancel = new EventEmitter<void>();

  protected readonly maxTitle = CUSTOM_TITLE_MAX;
  protected readonly minPrice = CUSTOM_PRICE_MIN;
  protected readonly maxPrice = CUSTOM_PRICE_MAX;
  protected readonly title = signal('');
  protected readonly price = signal<number | null>(null);
  protected readonly touched = signal(false);

  protected problem(): string | null {
    return validateCustomReward({ title: this.title(), price: this.price() });
  }

  protected setPrice(raw: string): void {
    this.price.set(raw === '' ? null : Number(raw));
  }

  protected submit(event: Event): void {
    event.preventDefault();
    this.touched.set(true);
    const price = this.price();
    if (this.problem() || price === null) return;
    this.create.emit({ title: this.title().trim(), price });
  }
}
