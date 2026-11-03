import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

@Component({
  selector: 'app-streak-badge',
  standalone: true,
  imports: [CommonModule],
  template: `
    <span class="streak-badge" [title]="'Racha actual: ' + streak + ' días consecutivos'">
      <span class="flame" aria-hidden="true">🔥</span>
      <span class="count">{{ streak }}d</span>
    </span>
  `,
  styles: [`
    .streak-badge {
      display: inline-flex;
      align-items: center;
      gap: 0.25rem;
      background-color: rgba(249, 115, 22, 0.12);
      border: 1px solid rgba(249, 115, 22, 0.3);
      color: #FB923C;
      font-size: 0.75rem;
      font-weight: 700;
      padding: 0.2rem 0.5rem;
      border-radius: 4px;
      white-space: nowrap;
      user-select: none;
    }
    .flame {
      font-size: 0.8125rem;
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StreakBadgeComponent {
  @Input() streak = 0;
}

