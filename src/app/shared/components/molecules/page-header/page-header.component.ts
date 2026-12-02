import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';
import { UiActions } from '../../../../core/state/ui/ui.actions';
import { IconComponent } from '../../atoms/icon/icon.component';

export interface BreadcrumbItem {
  label: string;
  url?: string | string[];
}

@Component({
  selector: 'app-page-header',
  standalone: true,
  imports: [CommonModule, RouterLink, IconComponent],
  template: `
    <header class="page-header-bar">
      <div class="header-left">
        <button
          type="button"
          class="mobile-menu-btn"
          (click)="toggleMobileSidebar()"
          aria-label="Abrir navegación"
          title="Menú"
        >
          <app-icon name="menu" [size]="16" />
        </button>

        <div class="header-titles">
          @if (breadcrumbs.length > 0) {
            <nav class="breadcrumbs" aria-label="Ruta de navegación">
              @for (item of breadcrumbs; track item.label; let last = $last) {
                @if (item.url && !last) {
                  <a [routerLink]="item.url" class="crumb-link">{{ item.label }}</a>
                } @else {
                  <span class="crumb-current">{{ item.label }}</span>
                }
                @if (!last) {
                  <span class="crumb-sep" aria-hidden="true">/</span>
                }
              }
            </nav>
          }

          <div class="title-row">
            <h1 class="view-title">{{ title }}</h1>
            @if (badgeCount !== undefined && badgeCount !== null) {
              <span class="title-count num">{{ badgeCount }}</span>
            }
            @if (subtitle) {
              <span class="view-subtitle">{{ subtitle }}</span>
            }
          </div>
        </div>
      </div>

      <div class="header-actions">
        <ng-content select="[actions]" />
      </div>
    </header>
  `,
  styles: [
    `
      .page-header-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--space-4);
        min-height: var(--header-height);
        padding: var(--space-2) var(--space-6);
        background-color: var(--bg-surface);
        border-bottom: 1px solid var(--border-subtle);
        position: sticky;
        top: 0;
        z-index: 10;
      }
      .header-left {
        display: flex;
        align-items: center;
        gap: var(--space-3);
        min-width: 0;
      }
      .mobile-menu-btn {
        display: none;
        align-items: center;
        justify-content: center;
        width: var(--control-sm);
        height: var(--control-sm);
        background: transparent;
        border: 1px solid var(--border-default);
        border-radius: var(--radius-md);
        color: var(--text-secondary);
        cursor: pointer;
      }
      .mobile-menu-btn:hover {
        background-color: var(--bg-hover);
        color: var(--text-primary);
      }
      .header-titles {
        display: flex;
        flex-direction: column;
        gap: 2px;
        min-width: 0;
      }
      .breadcrumbs {
        display: flex;
        align-items: center;
        gap: var(--space-1);
        font-size: var(--text-xs);
        line-height: var(--leading-xs);
        color: var(--text-tertiary);
      }
      .crumb-link {
        color: var(--text-secondary);
        transition: color var(--dur-fast) var(--ease);
      }
      .crumb-link:hover {
        color: var(--text-primary);
      }
      .crumb-current {
        color: var(--text-tertiary);
      }
      .crumb-sep {
        color: var(--text-disabled);
      }
      .title-row {
        display: flex;
        align-items: baseline;
        gap: var(--space-2);
        flex-wrap: wrap;
      }
      .view-title {
        font-family: var(--font-pixel);
        letter-spacing: 0.02em;
        font-size: var(--text-lg);
        line-height: var(--leading-lg);
        font-weight: 600;
        color: var(--text-primary);
      }
      .title-count {
        display: inline-flex;
        align-items: center;
        padding: 0 var(--space-2);
        height: 18px;
        border-radius: var(--radius-sm);
        background-color: var(--bg-active);
        border: 1px solid var(--border-subtle);
        font-size: var(--text-2xs);
        font-weight: 500;
        color: var(--text-secondary);
      }
      .view-subtitle {
        font-size: var(--text-xs);
        color: var(--text-tertiary);
      }
      .header-actions {
        display: flex;
        align-items: center;
        gap: var(--space-2);
        flex-shrink: 0;
      }
      @media (max-width: 900px) {
        .page-header-bar {
          padding: var(--space-2) var(--space-4);
          flex-wrap: wrap;
        }
        .mobile-menu-btn {
          display: inline-flex;
        }
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PageHeaderComponent {
  private readonly store = inject(Store, { optional: true });

  @Input() breadcrumbs: BreadcrumbItem[] = [];
  @Input() title = '';
  @Input() subtitle?: string;
  @Input() badgeCount?: number | null;

  toggleMobileSidebar(): void {
    this.store?.dispatch(UiActions.toggleMobileSidebar());
  }
}
