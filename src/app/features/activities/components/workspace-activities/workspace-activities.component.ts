import { AsyncPipe, CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { map } from 'rxjs';
import { CreateActivityPayload } from '../../../../core/models/activity.model';
import { ButtonComponent } from '../../../../shared/components/atoms/button/button.component';
import { ProgressBarComponent } from '../../../../shared/components/atoms/progress-bar/progress-bar.component';
import { AlertComponent } from '../../../../shared/components/molecules/alert/alert.component';
import { EmptyStateComponent } from '../../../../shared/components/molecules/empty-state/empty-state.component';
import { NavbarComponent } from '../../../../shared/components/organisms/navbar/navbar.component';
import { AuthActions } from '../../../auth/state/auth.actions';
import { selectUser } from '../../../auth/state/auth.feature';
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
  selectIsSubmitting,
  selectLevelUpInfo,
} from '../../state/activities.feature';
import { ActivityCardComponent } from '../activity-card/activity-card.component';
import { ActivityDrawerComponent } from '../activity-drawer/activity-drawer.component';

@Component({
  selector: 'app-workspace-activities',
  standalone: true,
  imports: [
    CommonModule,
    AsyncPipe,
    RouterLink,
    NavbarComponent,
    AlertComponent,
    EmptyStateComponent,
    ButtonComponent,
    ProgressBarComponent,
    ActivityCardComponent,
    ActivityDrawerComponent,
  ],
  templateUrl: './workspace-activities.component.html',
  styleUrl: './workspace-activities.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkspaceActivitiesComponent implements OnInit {
  private readonly store = inject(Store);
  private readonly route = inject(ActivatedRoute);
  private readonly actions$ = inject(Actions);

  projectId = '';

  readonly allActivities$ = this.store.select(selectAllActivities);
  readonly isLoading$ = this.store.select(selectIsLoading);
  readonly isSubmitting$ = this.store.select(selectIsSubmitting);
  readonly completingIds$ = this.store.select(selectCompletingIds);
  readonly error$ = this.store.select(selectError);
  readonly levelUpInfo$ = this.store.select(selectLevelUpInfo);
  readonly stats$ = this.store.select(selectCompletionStats);
  readonly user$ = this.store.select(selectUser);

  readonly isDrawerOpen = signal(false);
  readonly currentFilter = signal<'ALL' | 'PENDING' | 'COMPLETED'>('ALL');

  readonly filteredActivities$ = this.allActivities$.pipe(
    map((activities) => {
      const f = this.currentFilter();
      if (f === 'PENDING') return activities.filter((a) => a.status === 'PENDING');
      if (f === 'COMPLETED') return activities.filter((a) => a.status === 'COMPLETED');
      return activities;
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
    }
  }

  setFilter(filter: 'ALL' | 'PENDING' | 'COMPLETED'): void {
    this.currentFilter.set(filter);
  }

  openDrawer(): void {
    this.isDrawerOpen.set(true);
  }

  closeDrawer(): void {
    this.isDrawerOpen.set(false);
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
