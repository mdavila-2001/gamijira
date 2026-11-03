import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { User } from '../../../../core/models/user.model';

@Component({
  selector: 'app-user-stats',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (user) {
      <div class="user-info">
        <span class="user-name">{{ user.firstName }} {{ user.paternalSurname }}</span>
        <span class="user-meta">Nivel {{ user.currentLevel }} · {{ user.totalXp }} XP</span>
      </div>
    }
  `,
  styles: [`
    .user-info {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 0.125rem;
      line-height: 1.2;
    }
    .user-name {
      font-size: 0.875rem;
      font-weight: 600;
      color: #F8FAFC;
    }
    .user-meta {
      font-size: 0.75rem;
      color: #94A3B8;
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserStatsComponent {
  @Input() user: User | null = null;
}

