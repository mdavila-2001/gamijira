import { AsyncPipe, CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { map } from 'rxjs';
import { ActivityItem, CreateActivityPayload } from '../../../../core/models/activity.model';
import {
  AddMemberPayload,
  ProjectMember,
  UserSearchItem,
} from '../../../../core/models/project.model';
import {
  canCompleteActivity,
  canEditActivities,
  canManageMembers,
  resolveProjectAccess,
} from '../../../../core/permissions/project-access';
import { ButtonComponent } from '../../../../shared/components/atoms/button/button.component';
import { IconComponent } from '../../../../shared/components/atoms/icon/icon.component';
import { ProgressBarComponent } from '../../../../shared/components/atoms/progress-bar/progress-bar.component';
import { AlertComponent } from '../../../../shared/components/molecules/alert/alert.component';
import { EmptyStateComponent } from '../../../../shared/components/molecules/empty-state/empty-state.component';
import {
  BreadcrumbItem,
  PageHeaderComponent,
} from '../../../../shared/components/molecules/page-header/page-header.component';
import { AuthActions } from '../../../auth/state/auth.actions';
import { selectUser } from '../../../auth/state/auth.feature';
import { ProjectMembersModalComponent } from '../../../projects/components/project-members-modal/project-members-modal.component';
import { ProjectsService } from '../../../projects/services/projects.service';
import {
  ActivitiesApiActions,
  ActivitiesPageActions,
} from '../../state/activities.actions';
import {
  selectAllActivities,
  selectCompletingIds,
  selectCompletionStats,
  selectError,
  selectIsLoading,
  selectIsLoadingSchedule,
  selectIsSubmitting,
  selectLevelUpInfo,
  selectProjectActivities,
} from '../../state/activities.feature';
import { describeSchedule } from '../../utils/schedule.util';
import { ActivityCardComponent } from '../activity-card/activity-card.component';
import { KanbanBoardComponent, KanbanMoveEvent } from '../kanban-board/kanban-board.component';
import { ActivityDrawerComponent } from '../activity-drawer/activity-drawer.component';

const MIN_USER_SEARCH_LENGTH = 2;

type WorkspaceFilter = 'ALL' | 'PENDING' | 'COMPLETED' | 'SCHEDULE' | 'BOARD';

const FILTER_PREDICATES: Partial<Record<WorkspaceFilter, (a: ActivityItem) => boolean>> = {
  PENDING: (a) => a.status === 'PENDING',
  COMPLETED: (a) => a.status === 'COMPLETED',
};

@Component({
  selector: 'app-workspace-activities',
  standalone: true,
  imports: [
    CommonModule,
    AsyncPipe,
    PageHeaderComponent,
    AlertComponent,
    EmptyStateComponent,
    ButtonComponent,
    IconComponent,
    ProgressBarComponent,
    ActivityCardComponent,
    ActivityDrawerComponent,
    KanbanBoardComponent,
    ProjectMembersModalComponent,
  ],
  templateUrl: './workspace-activities.component.html',
  styleUrl: './workspace-activities.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkspaceActivitiesComponent implements OnInit {
  private readonly store = inject(Store);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly actions$ = inject(Actions);
  private readonly projectsService = inject(ProjectsService, { optional: true });

  projectId = '';
  readonly projectName = signal<string>('Proyecto');

  readonly allActivities$ = this.store.select(selectAllActivities);
  readonly isLoading$ = this.store.select(selectIsLoading);
  readonly isSubmitting$ = this.store.select(selectIsSubmitting);
  readonly completingIds$ = this.store.select(selectCompletingIds);
  readonly error$ = this.store.select(selectError);
  readonly levelUpInfo$ = this.store.select(selectLevelUpInfo);
  readonly stats$ = this.store.select(selectCompletionStats);
  readonly user$ = this.store.select(selectUser);

  readonly isDrawerOpen = signal(false);
  readonly isMembersModalOpen = signal(false);
  readonly projectMembers = signal<ProjectMember[]>([]);
  readonly userSearchResults = signal<UserSearchItem[]>([]);
  readonly isMembersSubmitting = signal(false);
  readonly membersError = signal<string | null>(null);
  readonly currentFilter = signal<WorkspaceFilter>('ALL');
  readonly schedule$ = this.store.select(selectProjectActivities);
  readonly isLoadingSchedule$ = this.store.select(selectIsLoadingSchedule);
  readonly describeSchedule = describeSchedule;

  readonly breadcrumbs = computed<BreadcrumbItem[]>(() => [
    { label: 'Proyectos', url: '/projects' },
    { label: this.projectName() },
    { label: 'Actividades' },
  ]);

  private readonly currentUser = toSignal(this.user$, { initialValue: null });
  readonly access = computed(() =>
    resolveProjectAccess(this.projectMembers(), this.currentUser())
  );
  readonly canManage = computed(() => canManageMembers(this.access()));
  readonly canEdit = computed(() => canEditActivities(this.access()));

  /** Mismas reglas que completar: editar el proyecto y, si está asignada a otra persona, ser OWNER. */
  readonly canMoveCard = (activity: ActivityItem): boolean => this.canComplete(activity);

  handleMove({ activity, target }: KanbanMoveEvent): void {
    if (target === 'COMPLETED') {
      // Completar otorga XP y racha: reutiliza el flujo existente.
      this.handleComplete(activity.activityId);
      return;
    }
    if (target === 'SKIPPED') return;
    this.store.dispatch(
      ActivitiesPageActions.moveActivity({
        payload: {
          projectId: this.projectId,
          activityId: activity.activityId,
          status: target,
          previousStatus: activity.status,
          executionDate: activity.executionDate,
        },
      })
    );
  }

  canComplete(activity: ActivityItem): boolean {
    return canCompleteActivity(this.access(), activity);
  }

  readonly assignableMembers = computed(() =>
    this.projectMembers().map((m) => ({
      id: m.userId,
      username: m.user?.username ?? m.userId,
    }))
  );

  readonly filteredActivities$ = this.allActivities$.pipe(
    map((activities) => {
      const predicate = FILTER_PREDICATES[this.currentFilter()];
      return predicate ? activities.filter(predicate) : activities;
    })
  );

  constructor() {
    this.actions$
      .pipe(
        ofType(ActivitiesApiActions.createActivitySuccess),
        takeUntilDestroyed()
      )
      .subscribe(() => {
        this.isDrawerOpen.set(false);
      });
  }

  ngOnInit(): void {
    this.projectId = this.route.snapshot.paramMap.get('id') || '';
    if (this.projectId) {
      this.store.dispatch(
        ActivitiesPageActions.enterProjectWorkspace({ projectId: this.projectId })
      );
      this.loadProjectMembers();
    }
  }

  loadProjectMembers(): void {
    if (!this.projectsService || !this.projectId) return;
    this.projectsService.getProjectById(this.projectId).subscribe({
      next: (proj) => {
        if (proj.name) {
          this.projectName.set(proj.name);
        }
        this.projectMembers.set(proj.members ?? []);
      },
      error: () => {
        // Ignorar silenciosamente si falla carga secundaria de miembros
      },
    });
  }

  setFilter(filter: WorkspaceFilter): void {
    this.currentFilter.set(filter);
    if (filter === 'SCHEDULE' && this.projectId) {
      this.store.dispatch(
        ActivitiesPageActions.loadProjectActivities({ projectId: this.projectId })
      );
    }
  }

  openDrawer(): void {
    this.isDrawerOpen.set(true);
  }

  closeDrawer(): void {
    this.isDrawerOpen.set(false);
  }

  goToReports(): void {
    if (this.projectId) {
      this.router.navigate(['/projects', this.projectId, 'reports']);
    }
  }

  openMembersModal(): void {
    this.membersError.set(null);
    this.loadProjectMembers();
    this.userSearchResults.set([]);
    this.isMembersModalOpen.set(true);
  }

  closeMembersModal(): void {
    this.isMembersModalOpen.set(false);
  }

  onSearchUsers(term: string): void {
    if (!this.projectsService) return;
    if (term.trim().length < MIN_USER_SEARCH_LENGTH) {
      this.userSearchResults.set([]);
      return;
    }
    this.projectsService.searchUsers(term).subscribe({
      next: (users) => this.userSearchResults.set(users),
      error: () => this.userSearchResults.set([]),
    });
  }

  onAddMember(payload: AddMemberPayload): void {
    if (!this.projectsService || !this.projectId) return;
    this.isMembersSubmitting.set(true);
    this.membersError.set(null);
    this.projectsService.addMember(this.projectId, payload).subscribe({
      next: () => {
        this.isMembersSubmitting.set(false);
        this.loadProjectMembers();
      },
      error: (err: { error?: { message?: string }; message?: string }) => {
        this.isMembersSubmitting.set(false);
        this.membersError.set(
          err.error?.message || err.message || 'Error al vincular miembro'
        );
      },
    });
  }

  onRemoveMember(userId: string): void {
    if (!this.projectsService || !this.projectId) return;
    this.isMembersSubmitting.set(true);
    this.membersError.set(null);
    this.projectsService.removeMember(this.projectId, userId).subscribe({
      next: () => {
        this.isMembersSubmitting.set(false);
        this.loadProjectMembers();
      },
      error: (err: { error?: { message?: string }; message?: string }) => {
        this.isMembersSubmitting.set(false);
        this.membersError.set(
          err.error?.message || err.message || 'Error al remover miembro'
        );
      },
    });
  }

  handleComplete(activityId: string): void {
    this.store.dispatch(
      ActivitiesPageActions.completeActivity({
        payload: {
          projectId: this.projectId,
          activityId,
        },
      })
    );
  }

  handleCreate(payload: CreateActivityPayload): void {
    this.store.dispatch(ActivitiesPageActions.createActivity({ payload }));
  }

  dismissLevelUp(): void {
    this.store.dispatch(ActivitiesPageActions.dismissLevelUp());
  }

  logout(): void {
    this.store.dispatch(AuthActions.logout());
  }

  isItemCompleting(activityId: string, completingIds: string[] | null): boolean {
    return !!completingIds?.includes(activityId);
  }
}
