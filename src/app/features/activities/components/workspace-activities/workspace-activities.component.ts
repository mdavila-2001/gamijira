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
import {
  ActivityItem,
  CreateActivityPayload,
  EditableActivity,
  ProjectActivityItem,
  UpdateActivityPayload,
} from '../../../../core/models/activity.model';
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
import { describeDay, describeDayOf, todayUtc } from '../../../../core/utils/date.utils';
import { ButtonComponent } from '../../../../shared/components/atoms/button/button.component';
import { DayStripComponent } from '../../../../shared/components/molecules/day-strip/day-strip.component';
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
import { SpriteId } from '../../../../shared/components/atoms/boss-sprite/sprite-data';
import { spriteIdForProject } from '../../../../shared/components/atoms/boss-sprite/sprite.utils';
import { BossHudComponent } from '../../../economy/components/boss-hud/boss-hud.component';
import { RewardsPageActions } from '../../../economy/state/rewards.actions';
import { selectBoss, selectBossHpPercent, selectClaiming } from '../../../economy/state/rewards.feature';
import { ProjectMembersModalComponent } from '../../../projects/components/project-members-modal/project-members-modal.component';
import { MembersPageActions } from '../../../projects/state/members.actions';
import {
  selectMembersError,
  selectMembersProjectName,
  selectMembersSubmitting,
  selectProjectMembers,
  selectUserSearchResults,
} from '../../../projects/state/members.feature';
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
  selectRewardWithheld,
  selectProjectActivities,
} from '../../state/activities.feature';
import { describeSchedule } from '../../utils/schedule.util';
import { ActivityCardComponent } from '../activity-card/activity-card.component';
import { KanbanBoardComponent, KanbanMoveEvent } from '../kanban-board/kanban-board.component';
import { ActivityDrawerComponent } from '../activity-drawer/activity-drawer.component';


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
    BossHudComponent,
    DayStripComponent,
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

  projectId = '';
  readonly projectName = toSignal(this.store.select(selectMembersProjectName), {
    initialValue: null,
  });

  readonly allActivities$ = this.store.select(selectAllActivities);
  readonly isLoading$ = this.store.select(selectIsLoading);
  readonly isSubmitting$ = this.store.select(selectIsSubmitting);
  readonly completingIds$ = this.store.select(selectCompletingIds);
  readonly error$ = this.store.select(selectError);
  readonly levelUpInfo$ = this.store.select(selectLevelUpInfo);
  readonly rewardWithheld$ = this.store.select(selectRewardWithheld);
  readonly stats$ = this.store.select(selectCompletionStats);
  readonly user$ = this.store.select(selectUser);

  readonly boss = toSignal(this.store.select(selectBoss), { initialValue: null });
  readonly bossHpPercent = toSignal(this.store.select(selectBossHpPercent), { initialValue: 0 });
  readonly isClaiming = toSignal(this.store.select(selectClaiming), { initialValue: null });

  /** Monstruo estable por proyecto: sale del id, no se guarda. */
  readonly bossSprite = signal<SpriteId | null>(null);

  readonly isDrawerOpen = signal(false);
  readonly editingActivity = signal<EditableActivity | null>(null);
  readonly isMembersModalOpen = signal(false);
  readonly projectMembers = toSignal(this.store.select(selectProjectMembers), {
    initialValue: [] as ProjectMember[],
  });
  readonly userSearchResults = toSignal(this.store.select(selectUserSearchResults), {
    initialValue: [] as UserSearchItem[],
  });
  readonly isMembersSubmitting = toSignal(this.store.select(selectMembersSubmitting), {
    initialValue: false,
  });
  readonly membersError = toSignal(this.store.select(selectMembersError), { initialValue: null });
  readonly currentFilter = signal<WorkspaceFilter>('ALL');
  /** Hoy en UTC y el día que se está mirando en la lista y el tablero (hasta 7 días por delante). */
  readonly todayIso = todayUtc();
  readonly selectedDate = signal(this.todayIso);
  readonly isAhead = computed(() => this.selectedDate() !== this.todayIso);
  readonly dayText = computed(() => describeDay(this.selectedDate(), this.todayIso));
  readonly dayOfText = computed(() => describeDayOf(this.selectedDate(), this.todayIso));
  readonly schedule$ = this.store.select(selectProjectActivities);
  readonly isLoadingSchedule$ = this.store.select(selectIsLoadingSchedule);
  readonly describeSchedule = describeSchedule;

  readonly breadcrumbs = computed<BreadcrumbItem[]>(() => [
    { label: 'Proyectos', url: '/projects' },
    { label: this.projectName() ?? 'Proyecto' },
    { label: 'Actividades' },
  ]);

  private readonly currentUser = toSignal(this.user$, { initialValue: null });
  readonly access = computed(() =>
    resolveProjectAccess(this.projectMembers(), this.currentUser())
  );
  readonly canManage = computed(() => canManageMembers(this.access()));
  readonly canEdit = computed(() => canEditActivities(this.access()));

  readonly canMoveCard = (activity: ActivityItem): boolean => this.canComplete(activity);

  handleMove({ activity, target }: KanbanMoveEvent): void {
    if (target === 'COMPLETED') {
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
        ofType(
          ActivitiesApiActions.createActivitySuccess,
          ActivitiesApiActions.updateActivitySuccess
        ),
        takeUntilDestroyed()
      )
      .subscribe(() => {
        this.isDrawerOpen.set(false);
        this.editingActivity.set(null);
      });
  }

  ngOnInit(): void {
    this.projectId = this.route.snapshot.paramMap.get('id') || '';
    if (this.projectId) {
      this.store.dispatch(
        ActivitiesPageActions.enterProjectWorkspace({ projectId: this.projectId })
      );
      this.loadProjectMembers();
      this.bossSprite.set(spriteIdForProject(this.projectId));
      this.store.dispatch(RewardsPageActions.loadBoss({ projectId: this.projectId }));
    }
  }

  claimBoss(): void {
    this.store.dispatch(RewardsPageActions.claimBoss({ projectId: this.projectId }));
  }

  loadProjectMembers(): void {
    if (!this.projectId) return;
    this.store.dispatch(MembersPageActions.loadMembers({ projectId: this.projectId }));
  }

  selectDate(date: string): void {
    this.selectedDate.set(date);
    if (!this.projectId) return;
    this.store.dispatch(ActivitiesPageActions.enterProjectWorkspace({ projectId: this.projectId, date }));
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
    this.editingActivity.set(null);
    this.isDrawerOpen.set(true);
  }

  openEditDrawer(activity: ActivityItem | ProjectActivityItem): void {
    this.editingActivity.set({
      ...activity,
      projectId: this.projectId,
    });
    this.isDrawerOpen.set(true);
  }

  closeDrawer(): void {
    this.isDrawerOpen.set(false);
    this.editingActivity.set(null);
  }

  goToReports(): void {
    if (this.projectId) {
      this.router.navigate(['/projects', this.projectId, 'reports']);
    }
  }

  openMembersModal(): void {
    this.store.dispatch(MembersPageActions.dismissError());
    this.store.dispatch(MembersPageActions.clearSearch());
    this.loadProjectMembers();
    this.isMembersModalOpen.set(true);
  }

  closeMembersModal(): void {
    this.isMembersModalOpen.set(false);
  }

  onSearchUsers(term: string): void {
    this.store.dispatch(MembersPageActions.searchUsers({ term }));
  }

  onAddMember(payload: AddMemberPayload): void {
    if (!this.projectId) return;
    this.store.dispatch(MembersPageActions.addMember({ projectId: this.projectId, payload }));
  }

  onRemoveMember(userId: string): void {
    if (!this.projectId) return;
    this.store.dispatch(MembersPageActions.removeMember({ projectId: this.projectId, userId }));
  }

  handleComplete(activityId: string): void {
    this.store.dispatch(
      ActivitiesPageActions.completeActivity({
        payload: {
          projectId: this.projectId,
          activityId,
          executionDate: this.selectedDate(),
        },
      })
    );
  }

  handleCreate(payload: CreateActivityPayload): void {
    this.store.dispatch(ActivitiesPageActions.createActivity({ payload }));
  }

  handleUpdate({
    activityId,
    payload,
  }: {
    activityId: string;
    payload: UpdateActivityPayload;
  }): void {
    this.store.dispatch(
      ActivitiesPageActions.updateActivity({
        projectId: this.projectId,
        activityId,
        payload,
      })
    );
  }

  dismissLevelUp(): void {
    this.store.dispatch(ActivitiesPageActions.dismissLevelUp());
  }

  dismissRewardNotice(): void {
    this.store.dispatch(ActivitiesPageActions.dismissRewardNotice());
  }

  logout(): void {
    this.store.dispatch(AuthActions.logout());
  }

  isItemCompleting(activityId: string, completingIds: string[] | null): boolean {
    return !!completingIds?.includes(activityId);
  }
}
