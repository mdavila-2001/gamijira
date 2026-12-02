import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { BossView } from '../../../../core/models/rewards.model';
import { ButtonComponent } from '../../../../shared/components/atoms/button/button.component';
import { BossSpriteComponent } from '../../../../shared/components/atoms/boss-sprite/boss-sprite.component';
import { SpriteId } from '../../../../shared/components/atoms/boss-sprite/sprite-data';
import { IconComponent } from '../../../../shared/components/atoms/icon/icon.component';

/** Boss semanal del proyecto: la vida baja con cada tarea completada. Presentacional puro. */
@Component({
  selector: 'app-boss-hud',
  standalone: true,
  imports: [ButtonComponent, IconComponent, BossSpriteComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (boss) {
      <section class="boss" [class.defeated]="boss.defeated" aria-label="Boss de la semana" data-testid="boss-hud">
        <div class="boss-row">
          @if (spriteId) {
            <app-boss-sprite [sprite]="spriteId" [size]="48" [defeated]="boss.defeated" />
          }
          <div class="boss-body">
        <div class="boss-head">
          <app-icon name="swords" [size]="16" />
          <h2 class="boss-title">Boss de la semana</h2>
          <span class="boss-week num">{{ boss.weekStart }} → {{ boss.weekEnd }}</span>
        </div>

        @if (boss.maxHp === 0) {
          <p class="boss-note">Aún no hay tareas esta semana. Crea una actividad y el Boss aparece.</p>
        } @else {
          <div class="boss-bar" role="progressbar" aria-label="Vida del Boss"
               [attr.aria-valuenow]="boss.hp" aria-valuemin="0" [attr.aria-valuemax]="boss.maxHp">
            <div class="boss-fill" [style.transform]="'scaleX(' + hpPercent / 100 + ')'"></div>
          </div>
          <div class="boss-foot">
            <span class="boss-hp num" data-testid="boss-hp">
              {{ boss.defeated ? 'Derrotado' : boss.hp + ' de ' + boss.maxHp + ' de vida' }}
            </span>
            @if (boss.claimable) {
              <app-button variant="primary" size="sm" [disabled]="claiming" (clicked)="claim.emit()">
                <app-icon name="gift" [size]="14" />
                <span>Reclamar {{ boss.chestCoins }} monedas</span>
              </app-button>
            } @else if (boss.claimed) {
              <span class="boss-claimed"><app-icon name="check" [size]="14" /> Cofre abierto</span>
            } @else if (boss.defeated) {
              <span class="boss-note">Solo quien aportó una tarea abre el cofre.</span>
            } @else {
              <span class="boss-note">Completa {{ boss.hp }} {{ boss.hp === 1 ? 'tarea' : 'tareas' }} para derrotarlo.</span>
            }
          </div>
        }
          </div>
        </div>
      </section>
    }
  `,
  styles: [
    `
      .boss {
        display: flex;
        flex-direction: column;
        gap: var(--space-2);
        padding: var(--space-3) var(--space-4);
        border: 1px solid var(--border-subtle);
        border-radius: var(--radius-lg);
        background: var(--bg-elevated);
      }
      .boss-row { display: flex; align-items: center; gap: var(--space-3); }
      .boss-body { display: flex; flex-direction: column; gap: var(--space-2); flex: 1; min-width: 0; }
      .boss-head { display: flex; align-items: center; gap: var(--space-2); color: var(--text-secondary); }
      .boss-title { margin: 0; font-size: var(--text-sm); font-weight: 600; color: var(--text-primary); }
      .boss-week { margin-left: auto; font-size: var(--text-2xs); color: var(--text-secondary); }
      .boss-bar { height: 10px; border-radius: 999px; background: var(--bg-active); overflow: hidden; }
      /* La vida baja con transform (no width): barato para el navegador y se puede interrumpir. */
      .boss-fill {
        height: 100%;
        width: 100%;
        background: var(--hp);
        transform-origin: left center;
        transition: transform var(--dur-base) var(--ease);
      }
      .boss-foot { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); flex-wrap: wrap; }
      .boss-hp { font-size: var(--text-sm); font-weight: 600; color: var(--text-primary); }
      .boss-note { margin: 0; font-size: var(--text-xs); color: var(--text-secondary); }
      .boss-claimed { display: inline-flex; align-items: center; gap: var(--space-1); font-size: var(--text-xs); color: var(--success); }
      .defeated .boss-title { color: var(--success); }
    `,
  ],
})
export class BossHudComponent {
  @Input() boss: BossView | null = null;
  @Input() hpPercent = 0;
  @Input() spriteId: SpriteId | null = null;
  @Input() claiming = false;
  @Output() claim = new EventEmitter<void>();
}
