import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

@Component({
  selector: 'app-avatar',
  standalone: true,
  imports: [CommonModule],
  template: `
    <span
      class="avatar"
      [class.avatar-sm]="size === 'sm'"
      [class.avatar-md]="size === 'md'"
      [title]="name"
    >
      {{ initials }}
    </span>
  `,
  styles: [`
    .avatar {
      border-radius: 50%;
      background-color: #6366F1;
      color: #FFFFFF;
      font-weight: 700;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      user-select: none;
      flex-shrink: 0;
    }
    .avatar-sm {
      width: 20px;
      height: 20px;
      font-size: 0.625rem;
    }
    .avatar-md {
      width: 32px;
      height: 32px;
      font-size: 0.8125rem;
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AvatarComponent {
  @Input() name = '';
  @Input() size: 'sm' | 'md' = 'sm';

  get initials(): string {
    if (!this.name) return 'NA';
    const parts = this.name.trim().split(/\s+/);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return this.name.slice(0, 2).toUpperCase();
  }
}

