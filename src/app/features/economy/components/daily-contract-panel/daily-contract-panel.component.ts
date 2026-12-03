import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { ContractToday } from '../../../../core/models/contract.model';
import { ButtonComponent } from '../../../../shared/components/atoms/button/button.component';
import { IconComponent } from '../../../../shared/components/atoms/icon/icon.component';

/** Pacto de enfoque diario: apostar monedas a cumplir 3 tareas hoy. Presentacional puro, confirmación en línea. */
@Component({
  selector: 'app-daily-contract-panel',
  standalone: true,
  imports: [ButtonComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (today) {
      <section class="contract pixel-frame" aria-label="Pacto de enfoque" data-testid="contract-panel">
        <div class="head">
          <app-icon name="target" [size]="16" />
          <h2 class="title">Pacto de enfoque</h2>
        </div>

        @if (!today.contract) {
          <p class="note">Apuesta monedas a completar {{ today.targetCompletions }} tareas hoy. Si cumples, cobras 1,5 veces lo apostado.</p>
          @if (confirmingStake !== null) {
            <div class="actions">
              <app-button variant="primary" size="md" [disabled]="busy" (clicked)="confirm.emit(confirmingStake)" data-testid="contract-confirm">
                Confirmar pacto · {{ confirmingStake }} monedas
              </app-button>
              <app-button variant="ghost" size="md" (clicked)="cancel.emit()">Cancelar</app-button>
            </div>
          } @else {
            <div class="actions">
              @for (option of today.stakes; track option.stakeCoins) {
                <app-button variant="secondary" size="md" [disabled]="coinBalance < option.stakeCoins" (clicked)="ask.emit(option.stakeCoins)"
                            [attr.data-testid]="'contract-stake-' + option.stakeCoins">
                  Apostar {{ option.stakeCoins }} monedas
                </app-button>
              }
            </div>
            @if (today.stakes.length > 0 && coinBalance < today.stakes[0].stakeCoins) {
              <p class="note small" data-testid="contract-poor">Necesitas al menos {{ today.stakes[0].stakeCoins }} monedas para sellar un pacto.</p>
            }
          }
        } @else if (today.contract.status === 'WON') {
          <p class="done" data-testid="contract-won"><app-icon name="check-circle" [size]="16" /> Pacto cumplido: cobraste {{ today.contract.payoutCoins }} monedas.</p>
        } @else if (today.contract.status === 'LOST') {
          <p class="note">El pacto venció. Mañana puedes sellar otro.</p>
        } @else {
          <div class="progress">
            <span class="count num" data-testid="contract-progress">{{ today.contract.progress }} / {{ today.contract.targetCompletions }}</span>
            <div class="bar pixel-segments" role="progressbar" aria-label="Avance del pacto"
                 [attr.aria-valuenow]="today.contract.progress" aria-valuemin="0" [attr.aria-valuemax]="today.contract.targetCompletions">
              <div class="fill" [style.transform]="'scaleX(' + today.contract.progress / today.contract.targetCompletions + ')'"></div>
            </div>
          </div>
          <p class="note small num">Apuesta {{ today.contract.stakeCoins }} · Pago {{ today.contract.payoutCoins }}. Cuentan las tareas que completes desde ahora.</p>
          @if (today.contract.claimable) {
            <app-button variant="primary" size="md" [disabled]="busy" (clicked)="claim.emit()" data-testid="contract-claim">
              <app-icon name="coins" [size]="14" /> Reclamar {{ today.contract.payoutCoins }} monedas
            </app-button>
          }
        }
      </section>
    }
  `,
  styles: [
    `
      .contract { display: flex; flex-direction: column; gap: var(--space-3); margin: 2px; padding: var(--space-3) var(--space-4); background: var(--bg-elevated); }
      .head { display: flex; align-items: center; gap: var(--space-2); color: var(--text-secondary); }
      .title { margin: 0; font-size: var(--text-sm); font-weight: 600; color: var(--text-primary); }
      .note { margin: 0; font-size: var(--text-sm); color: var(--text-secondary); }
      .note.small { font-size: var(--text-xs); }
      .actions { display: flex; gap: var(--space-2); flex-wrap: wrap; }
      .progress { display: flex; align-items: center; gap: var(--space-3); }
      .count { font-size: var(--text-lg); font-weight: 600; color: var(--text-primary); min-width: 44px; }
      .bar { flex: 1; height: 8px; border-radius: 999px; background: var(--bg-active); overflow: hidden; }
      .fill { height: 100%; width: 100%; background: var(--accent); transform-origin: left center; transition: transform var(--dur-base) var(--ease); }
      .done { margin: 0; display: inline-flex; align-items: center; gap: var(--space-2); font-size: var(--text-sm); color: var(--success); }
    `,
  ],
})
export class DailyContractPanelComponent {
  @Input() today: ContractToday | null = null;
  @Input() coinBalance = 0;
  @Input() confirmingStake: number | null = null;
  @Input() busy = false;
  @Output() ask = new EventEmitter<number>();
  @Output() cancel = new EventEmitter<void>();
  @Output() confirm = new EventEmitter<number>();
  @Output() claim = new EventEmitter<void>();
}
