import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { User } from '../../../../core/models/user.model';
import {
  DEFAULT_LEVEL_FACTOR,
  levelForXp,
  levelProgressPercentage,
} from '../../../../core/utils/gamification.utils';
import { IconComponent } from '../../atoms/icon/icon.component';
import { ProgressBarComponent } from '../../atoms/progress-bar/progress-bar.component';

@Component({
  selector: 'app-xp-progress',
  standalone: true,
  imports: [CommonModule, IconComponent, ProgressBarComponent],
  template: `
    @if (user) {
      <div class="xp-progress-block user-stats" [class.collapsed]="collapsed">
        <div class="xp-user-row">
          <span class="level-badge num" [title]="'Nivel ' + level">{{ level }}</span>
          @if (!collapsed) {
            <div class="xp-user-info">
              <span class="xp-user-name truncate">{{ fullName }}</span>
              <span class="xp-user-meta num">Nivel {{ level }} · {{ user.totalXp }} XP</span>
            </div>
            <span
              class="streak-pill num"
              [title]="'Racha actual: ' + user.currentStreak + ' días consecutivos'"
            >
              <app-icon name="flame" [size]="12" />
              <span>{{ user.currentStreak }}d</span>
            </span>
          }
        </div>

        @if (!collapsed) {
          <div class="xp-bar-wrap">
            <app-progress-bar [value]="progress.percentage" color="amber" height="4px" />
            <div class="xp-bar-caption num">
              <span>Nv. {{ level }}</span>
              <span>{{ user.totalXp }} / {{ progress.nextLevelXp }} XP ({{ progress.percentage }}%)</span>
            </div>
          </div>
        }
      </div>
    }
  `,
  styles: [
    `
      .xp-progress-block {
        display: flex;
        flex-direction: column;
        gap: var(--space-2);
        padding: var(--space-3);
        background-color: var(--bg-elevated);
        border: 1px solid var(--border-subtle);
        border-radius: var(--radius-md);
      }
      .xp-progress-block.collapsed {
        padding: var(--space-2);
        align-items: center;
      }
      .level-badge {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        min-width: 30px;
        height: 30px;
        padding: 0 var(--space-1);
        border-radius: var(--radius-md);
        background-color: var(--accent);
        color: var(--text-on-accent);
        font-family: var(--font-display);
        font-size: var(--text-md);
        font-weight: 700;
        letter-spacing: -0.03em;
      }
      .xp-user-row {
        display: flex;
        align-items: center;
        gap: var(--space-2);
        min-width: 0;
      }
      .xp-user-info {
        display: flex;
        flex-direction: column;
        min-width: 0;
        flex: 1;
      }
      .xp-user-name {
        font-size: var(--text-xs);
        font-weight: 600;
        color: var(--text-primary);
        line-height: var(--leading-xs);
      }
      .xp-user-meta {
        font-size: var(--text-2xs);
        color: var(--text-secondary);
        line-height: var(--leading-2xs);
      }
      .streak-pill {
        display: inline-flex;
        align-items: center;
        gap: 2px;
        padding: 1px var(--space-2);
        border-radius: var(--radius-sm);
        background-color: var(--warning-subtle);
        border: 1px solid var(--warning-border);
        color: var(--warning);
        font-size: var(--text-2xs);
        font-weight: 600;
        flex-shrink: 0;
      }
      .xp-bar-wrap {
        display: flex;
        flex-direction: column;
        gap: var(--space-1);
      }
      .xp-bar-caption {
        display: flex;
        justify-content: space-between;
        font-size: var(--text-2xs);
        color: var(--text-tertiary);
        line-height: var(--leading-2xs);
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class XpProgressComponent {
  @Input() user: User | null = null;
  @Input() collapsed = false;
  /** Factor de la curva de niveles de las reglas; sin él (o si es inválido) se usa el valor por defecto. */
  @Input() levelFactor: number | null = null;

  get fullName(): string {
    if (!this.user) return '';
    return `${this.user.firstName} ${this.user.paternalSurname}`.trim();
  }

  /** Factor de la curva de niveles: el de las reglas, o el valor por defecto si falta o es inválido. */
  private get factor(): number {
    return this.levelFactor !== null && this.levelFactor > 0 ? this.levelFactor : DEFAULT_LEVEL_FACTOR;
  }

  /**
   * Nivel derivado del XP y de las reglas vigentes. Coincide con el del servidor, pero no
   * depende del nivel guardado en la sesión, que queda desactualizado si un administrador
   * cambia el factor mientras el usuario tiene la sesión abierta.
   */
  get level(): number {
    return this.user ? levelForXp(this.user.totalXp, this.factor) : 1;
  }

  get progress(): { currentFloorXp: number; nextLevelXp: number; percentage: number } {
    if (!this.user) {
      return { currentFloorXp: 0, nextLevelXp: 100, percentage: 0 };
    }
    return levelProgressPercentage(this.user.totalXp, this.level, this.factor);
  }
}
