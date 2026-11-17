import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { User } from '../../../../core/models/user.model';
import { ButtonComponent } from '../../atoms/button/button.component';
import { StreakBadgeComponent } from '../../molecules/streak-badge/streak-badge.component';
import { UserStatsComponent } from '../../molecules/user-stats/user-stats.component';

export type NavbarActiveTab = 'projects' | 'daily' | 'admin' | 'none';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    ButtonComponent,
    StreakBadgeComponent,
    UserStatsComponent,
  ],
  template: `
    <header class="navbar">
      <div class="nav-left">
        @if (backUrl) {
          <a [routerLink]="backUrl" class="back-link" title="Volver">
            <svg class="back-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
          </a>
        }
        <div class="nav-brand">
          <span class="brand-badge">GJ</span>
          <span class="brand-title">GamiJira</span>
        </div>
      </div>

      <nav class="nav-links">
        @if (user?.systemRole === 'SUPER_ADMIN') {
          <a
            routerLink="/admin"
            class="nav-tab"
            data-testid="nav-admin"
            [class.active]="activeTab === 'admin'"
          >
            Administración y Estadísticas
          </a>
        } @else {
          <a
            routerLink="/projects"
            class="nav-tab"
            data-testid="nav-projects"
            [class.active]="activeTab === 'projects'"
          >
            Proyectos
          </a>
          <a
            routerLink="/my-activities"
            class="nav-tab"
            data-testid="nav-daily"
            [class.active]="activeTab === 'daily'"
          >
            Mis Tareas del Día
          </a>
        }
      </nav>

      <div class="user-menu">
        @if (user && user.systemRole !== 'SUPER_ADMIN') {
          <div class="user-stats">
            <app-streak-badge [streak]="user.currentStreak" />
            <app-user-stats [user]="user" />
          </div>
        }
        <app-button variant="secondary" size="sm" (clicked)="logout.emit()" title="Cerrar sesión">
          Salir
        </app-button>
      </div>
    </header>
  `,
  styles: [`
    .navbar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.75rem 1.5rem;
      background-color: #1E293B;
      border-bottom: 1px solid #334155;
      gap: 1rem;
      box-sizing: border-box;
      width: 100%;
    }
    .nav-left {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }
    .back-link {
      color: #94A3B8;
      display: flex;
      align-items: center;
      padding: 0.25rem;
      border-radius: 4px;
      transition: color 0.15s;
    }
    .back-link:hover {
      color: #F8FAFC;
    }
    .back-icon {
      width: 20px;
      height: 20px;
    }
    .nav-brand {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }
    .brand-badge {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 32px;
      height: 32px;
      background-color: #6366F1;
      color: #FFFFFF;
      font-weight: 700;
      font-size: 0.875rem;
      border-radius: 6px;
    }
    .brand-title {
      font-size: 1.125rem;
      font-weight: 700;
      color: #F8FAFC;
    }
    .nav-links {
      display: flex;
      gap: 0.5rem;
    }
    .nav-tab {
      color: #94A3B8;
      text-decoration: none;
      font-size: 0.875rem;
      font-weight: 500;
      padding: 0.35rem 0.75rem;
      border-radius: 5px;
      transition: all 0.15s;
    }
    .nav-tab:hover,
    .nav-tab.active {
      color: #FFFFFF;
      background-color: #334155;
    }
    .user-menu {
      display: flex;
      align-items: center;
      gap: 0.875rem;
    }
    .user-stats {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NavbarComponent {
  @Input() user: User | null = null;
  @Input() activeTab: NavbarActiveTab = 'none';
  @Input() backUrl?: string;

  @Output() logout = new EventEmitter<void>();
}

