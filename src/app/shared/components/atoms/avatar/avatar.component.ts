import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

@Component({
  selector: 'app-avatar',
  standalone: true,
  imports: [CommonModule],
  template: `
    <span
      class="avatar"
      [class.avatar-xs]="size === 'xs'"
      [class.avatar-sm]="size === 'sm'"
      [class.avatar-md]="size === 'md'"
      [title]="name"
    >
      {{ initials }}
    </span>
  `,
  styles: [
    `
      .avatar {
        border-radius: var(--radius-full);
        background-color: var(--accent-subtle);
        border: 1px solid var(--accent-border);
        color: var(--accent-text);
        font-weight: 600;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        user-select: none;
        flex-shrink: 0;
      }
      .avatar-xs {
        width: 16px;
        height: 16px;
        font-size: var(--text-2xs);
      }
      .avatar-sm {
        width: 20px;
        height: 20px;
        font-size: var(--text-2xs);
      }
      .avatar-md {
        width: 28px;
        height: 28px;
        font-size: var(--text-xs);
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AvatarComponent {
  @Input() name = '';
  @Input() size: 'xs' | 'sm' | 'md' = 'sm';

  get initials(): string {
    if (!this.name) return 'NA';
    const parts = this.name.trim().split(/\s+/);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return this.name.slice(0, 2).toUpperCase();
  }
}
