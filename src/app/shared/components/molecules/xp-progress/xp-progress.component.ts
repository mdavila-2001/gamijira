import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { User } from '../../../../core/models/user.model';
import { XpProgress } from '../../../../core/state/gamification/gamification.selectors';
import { AvatarLoadout } from '../../../../core/models/avatar.model';
import { HeroAvatarComponent } from '../../atoms/hero-avatar/hero-avatar.component';
import { IconComponent } from '../../atoms/icon/icon.component';
import { ProgressBarComponent } from '../../atoms/progress-bar/progress-bar.component';

@Component({
  selector: 'app-xp-progress',
  standalone: true,
  imports: [CommonModule, IconComponent, ProgressBarComponent, HeroAvatarComponent],
  template: `
    @if (user) {
      <div class="xp-progress-block user-stats" [class.collapsed]="collapsed">
        <div class="xp-user-row">
          @if (avatar) {
            <app-hero-avatar [loadout]="avatar" [size]="32" [name]="fullName" data-testid="sidebar-avatar" />
          } @else {
            <span class="level-badge num" [title]="'Nivel ' + level">{{ level }}</span>
          }
          @if (!collapsed) {
            <div class="xp-user-info">
              <span class="xp-user-name truncate">{{ fullName }}</span>
              @if (titleLabel) {
                <span class="xp-user-title truncate" data-testid="equipped-title">{{ titleLabel }}</span>
              }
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

          <div class="wallet-row num" [title]="'Saldo de monedas'">
            <app-icon name="coins" [size]="14" />
            <span class="coin-amount" aria-label="Monedas">{{ coinBalance }}</span>
            <span class="coin-label">monedas</span>
          </div>
        }
      </div>
    }
  `,
  styles: [
    `
      .xp-user-title { font-size: var(--text-2xs); color: var(--accent-text); }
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
        font-family: var(--font-pixel);
        font-weight: 700;
        font-size: var(--text-lg);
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
      .wallet-row {
        display: flex;
        align-items: center;
        gap: var(--space-2);
        color: var(--coin);
        font-size: var(--text-xs);
        font-weight: 600;
        line-height: var(--leading-2xs);
      }
      .coin-label {
        color: var(--text-secondary);
        font-weight: 400;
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
  /** Nivel y avance ya calculados por `selectXpView`: el componente solo los muestra. */
  @Input() level = 1;
  @Input() progress: XpProgress = { currentFloorXp: 0, nextLevelXp: 100, percentage: 0 };
  @Input() titleLabel: string | null = null;
  @Input() avatar: AvatarLoadout | null = null;
  @Input() coinBalance = 0;

  get fullName(): string {
    if (!this.user) return '';
    return `${this.user.firstName} ${this.user.paternalSurname}`.trim();
  }
}
