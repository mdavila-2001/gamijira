import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { QuestCode, QuestView } from '../../../../core/models/rewards.model';
import { ButtonComponent } from '../../../../shared/components/atoms/button/button.component';
import { IconComponent } from '../../../../shared/components/atoms/icon/icon.component';

/** Misiones del día: lista densa, una fila por misión. Presentacional puro. */
@Component({
  selector: 'app-daily-quests-panel',
  standalone: true,
  imports: [ButtonComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (quests.length > 0) {
      <section class="quests" aria-label="Misiones del día" data-testid="quests-panel">
        <div class="quests-head">
          <app-icon name="target" [size]="16" />
          <h2 class="quests-title">Misiones de hoy</h2>
        </div>
        <ul class="quest-list">
          @for (quest of quests; track quest.code) {
            <li class="quest" [class.claimed]="quest.claimed" [attr.data-testid]="'quest-' + quest.code">
              <div class="quest-main">
                <span class="quest-name">{{ quest.title }}</span>
                <span class="quest-progress num">{{ quest.current }} / {{ quest.target }}</span>
              </div>
              @if (quest.claimable) {
                <app-button variant="primary" size="sm" [disabled]="claimingCode === quest.code" (clicked)="claim.emit(quest.code)">
                  <app-icon name="coins" [size]="14" />
                  <span>Reclamar {{ quest.coins }}</span>
                </app-button>
              } @else if (quest.claimed) {
                <span class="quest-state done"><app-icon name="check" [size]="14" /> Reclamada</span>
              } @else {
                <span class="quest-state num"><app-icon name="coins" [size]="14" /> {{ quest.coins }}</span>
              }
            </li>
          }
        </ul>
      </section>
    }
  `,
  styles: [
    `
      .quests { border: 1px solid var(--border-subtle); border-radius: var(--radius-lg); background: var(--bg-elevated); padding: var(--space-3) var(--space-4); }
      .quests-head { display: flex; align-items: center; gap: var(--space-2); color: var(--text-secondary); margin-bottom: var(--space-2); }
      .quests-title { margin: 0; font-size: var(--text-sm); font-weight: 600; color: var(--text-primary); }
      .quest-list { list-style: none; margin: 0; padding: 0; }
      .quest { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); min-height: 44px; border-top: 1px solid var(--border-subtle); }
      .quest:first-child { border-top: 0; }
      .quest-main { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
      .quest-name { font-size: var(--text-sm); color: var(--text-primary); }
      .claimed .quest-name { color: var(--text-secondary); }
      .quest-progress { font-size: var(--text-xs); color: var(--text-secondary); }
      .quest-state { display: inline-flex; align-items: center; gap: var(--space-1); font-size: var(--text-xs); color: var(--text-secondary); }
      .quest-state.done { color: var(--success); }
    `,
  ],
})
export class DailyQuestsPanelComponent {
  @Input() quests: QuestView[] = [];
  @Input() claimingCode: string | null = null;
  @Output() claim = new EventEmitter<QuestCode>();
}
