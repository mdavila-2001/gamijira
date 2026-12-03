import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output,
} from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { Project } from '../../../../core/models/project.model';
import { User } from '../../../../core/models/user.model';
import { ButtonComponent } from '../../atoms/button/button.component';
import { IconComponent } from '../../atoms/icon/icon.component';
import { XpView } from '../../../../core/state/gamification/gamification.selectors';
import { AvatarLoadout } from '../../../../core/models/avatar.model';
import { CompanionMood } from '../../../../core/models/companion.model';
import { CompanionPanelComponent } from '../../molecules/companion-panel/companion-panel.component';
import { XpProgressComponent } from '../../molecules/xp-progress/xp-progress.component';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    RouterLinkActive,
    ButtonComponent,
    IconComponent,
    XpProgressComponent,
    CompanionPanelComponent,
  ],
  template: `
    @if (mobileOpen) {
      <div class="sidebar-backdrop" (click)="closeMobile.emit()" aria-hidden="true"></div>
    }

    <aside
      class="sidebar"
      [class.collapsed]="collapsed"
      [class.mobile-open]="mobileOpen"
      aria-label="Navegación principal"
    >
      <div class="sidebar-top">
        <a
          [routerLink]="isSuperAdmin ? '/admin' : '/projects'"
          class="brand-link"
          [attr.data-testid]="isSuperAdmin ? 'nav-admin' : null"
          (click)="closeMobile.emit()"
        >
          <span class="brand-mark">GJ</span>
          @if (!collapsed) {
            <div class="brand-text">
              <span class="brand-name">GamiJira</span>
              <span class="brand-role">{{ isSuperAdmin ? 'Panel Admin' : 'Espacio de trabajo' }}</span>
            </div>
          }
        </a>

        <button
          type="button"
          class="collapse-btn"
          (click)="toggleCollapse.emit()"
          [title]="collapsed ? 'Expandir barra lateral' : 'Colapsar barra lateral'"
          [attr.aria-label]="collapsed ? 'Expandir barra lateral' : 'Colapsar barra lateral'"
        >
          <app-icon [name]="collapsed ? 'panel-left-open' : 'panel-left-close'" [size]="15" />
        </button>
      </div>

      <div class="sidebar-scroll">
        @if (isSuperAdmin) {
          <div class="nav-group">
            @if (!collapsed) {
              <span class="nav-group-label">Administración</span>
            }
            <nav class="nav-list">
              <a
                routerLink="/admin/stats"
                routerLinkActive="active"
                class="nav-item"
                data-testid="admin-tab-stats"
                title="Estadísticas"
                (click)="closeMobile.emit()"
              >
                <app-icon name="bar-chart-2" [size]="16" />
                @if (!collapsed) {
                  <span>Estadísticas</span>
                }
              </a>

              <a
                routerLink="/admin/users"
                routerLinkActive="active"
                class="nav-item"
                data-testid="admin-tab-users"
                title="Usuarios"
                (click)="closeMobile.emit()"
              >
                <app-icon name="users" [size]="16" />
                @if (!collapsed) {
                  <span>Usuarios</span>
                }
              </a>

              <a
                routerLink="/admin/activities"
                routerLinkActive="active"
                class="nav-item"
                data-testid="admin-tab-activities"
                title="Actividades"
                (click)="closeMobile.emit()"
              >
                <app-icon name="check-square" [size]="16" />
                @if (!collapsed) {
                  <span>Actividades</span>
                }
              </a>

              <a
                routerLink="/admin/rules"
                routerLinkActive="active"
                class="nav-item"
                data-testid="admin-tab-rules"
                title="Reglas"
                (click)="closeMobile.emit()"
              >
                <app-icon name="sliders" [size]="16" />
                @if (!collapsed) {
                  <span>Reglas</span>
                }
              </a>
            </nav>
          </div>
        } @else {
          <div class="nav-group">
            @if (!collapsed) {
              <span class="nav-group-label">Trabajo</span>
            }
            <nav class="nav-list">
              <a
                routerLink="/projects"
                routerLinkActive="active"
                [routerLinkActiveOptions]="{ exact: true }"
                class="nav-item"
                data-testid="nav-projects"
                title="Proyectos"
                (click)="closeMobile.emit()"
              >
                <app-icon name="folder-kanban" [size]="16" />
                @if (!collapsed) {
                  <span>Proyectos</span>
                }
              </a>

              <a
                routerLink="/my-activities"
                routerLinkActive="active"
                class="nav-item"
                data-testid="nav-daily"
                title="Mis Tareas del Día"
                (click)="closeMobile.emit()"
              >
                <app-icon name="check-square" [size]="16" />
                @if (!collapsed) {
                  <span>Mis Tareas del Día</span>
                }
              </a>

              <a
                routerLink="/profile"
                routerLinkActive="active"
                class="nav-item"
                data-testid="nav-profile"
                title="Ficha y libro contable"
                (click)="closeMobile.emit()"
              >
                <app-icon name="user" [size]="16" />
                @if (!collapsed) {
                  <span>Ficha y libro</span>
                }
              </a>

              <a
                routerLink="/shop"
                routerLinkActive="active"
                class="nav-item"
                data-testid="nav-shop"
                title="Tienda"
                (click)="closeMobile.emit()"
              >
                <app-icon name="shopping-bag" [size]="16" />
                @if (!collapsed) {
                  <span>Tienda</span>
                }
              </a>
            </nav>
          </div>

          @if (recentProjects.length > 0 && !collapsed) {
            <div class="nav-group">
              <span class="nav-group-label">Accesos rápidos</span>
              <div class="quick-projects">
                @for (proj of recentProjects; track proj.id) {
                  <div class="quick-project-row">
                    <a
                      [routerLink]="['/projects', proj.id, 'activities']"
                      routerLinkActive="active"
                      class="quick-project-link truncate"
                      [title]="proj.name"
                      (click)="closeMobile.emit()"
                    >
                      <span class="project-dot" aria-hidden="true"></span>
                      <span class="truncate">{{ proj.name }}</span>
                    </a>
                    <a
                      [routerLink]="['/projects', proj.id, 'reports']"
                      routerLinkActive="active"
                      class="quick-report-link"
                      [title]="'Reportes de ' + proj.name"
                      (click)="closeMobile.emit()"
                    >
                      <app-icon name="bar-chart-2" [size]="13" />
                    </a>
                  </div>
                }
              </div>
            </div>
          }
        }
      </div>

      <div class="sidebar-footer">
        @if (user && !isSuperAdmin) {
          <app-companion-panel
            [mood]="companionMood"
            [message]="companionMessage"
            [collapsed]="collapsed"
            [activeFocusId]="activeFocusId"
            (startFocus)="startFocus.emit()"
          />
          <app-xp-progress
            [user]="user"
            [collapsed]="collapsed"
            [level]="xp?.level ?? 1"
            [progress]="xp?.progress ?? emptyProgress"
            [coinBalance]="coinBalance"
            [titleLabel]="equippedTitle"
            [avatar]="avatar"
          />
        } @else if (user && isSuperAdmin && !collapsed) {
          <div class="admin-identity">
            <span class="admin-name truncate">{{ user.firstName }} {{ user.paternalSurname }}</span>
            <span class="admin-badge">SUPER_ADMIN</span>
          </div>
        }

        <div class="footer-controls" [class.collapsed]="collapsed">
          <app-button
            variant="secondary"
            size="sm"
            (clicked)="logout.emit()"
            title="Cerrar sesión"
          >
            <app-icon name="log-out" [size]="13" />
            @if (!collapsed) {
              <span>Salir</span>
            }
          </app-button>
        </div>
      </div>
    </aside>
  `,
  styleUrl: './sidebar.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SidebarComponent {
  @Input() user: User | null = null;
  @Input() projects: Project[] = [];
  @Input() collapsed = false;
  @Input() mobileOpen = false;
  @Input() equippedTitle: string | null = null;
  @Input() avatar: AvatarLoadout | null = null;
  @Input() companionMood: CompanionMood = 'CALM';
  @Input() companionMessage = '';
  @Input() activeFocusId: string | null = null;
  /** Nivel y avance de XP ya calculados (`selectXpView`). */
  @Input() xp: XpView | null = null;
  @Input() coinBalance = 0;
  protected readonly emptyProgress = { currentFloorXp: 0, nextLevelXp: 100, percentage: 0 };

  @Output() startFocus = new EventEmitter<void>();
  @Output() logout = new EventEmitter<void>();
  @Output() toggleCollapse = new EventEmitter<void>();
  @Output() closeMobile = new EventEmitter<void>();

  get isSuperAdmin(): boolean {
    return this.user?.systemRole === 'SUPER_ADMIN';
  }

  get recentProjects(): Project[] {
    return (this.projects ?? []).filter((p) => !p.isArchived).slice(0, 5);
  }
}
