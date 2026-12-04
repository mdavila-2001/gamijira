import { AsyncPipe, CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { Store } from '@ngrx/store';
import { QuestCode } from '../../../../core/models/rewards.model';
import { describeDay, describeDayOf, todayUtc } from '../../../../core/utils/date.utils';
import { DayStripComponent } from '../../../../shared/components/molecules/day-strip/day-strip.component';
import { ButtonComponent } from '../../../../shared/components/atoms/button/button.component';
import { IconComponent } from '../../../../shared/components/atoms/icon/icon.component';
import { ProgressBarComponent } from '../../../../shared/components/atoms/progress-bar/progress-bar.component';
import { AlertComponent } from '../../../../shared/components/molecules/alert/alert.component';
import { EmptyStateComponent } from '../../../../shared/components/molecules/empty-state/empty-state.component';
import { PageHeaderComponent } from '../../../../shared/components/molecules/page-header/page-header.component';
import { AuthActions } from '../../../auth/state/auth.actions';
import { selectUser } from '../../../auth/state/auth.feature';
import { DailyQuestsPanelComponent } from '../../../economy/components/daily-quests-panel/daily-quests-panel.component';
import { DailyContractPanelComponent } from '../../../economy/components/daily-contract-panel/daily-contract-panel.component';
import { selectCoinBalance } from '../../../economy/state/economy.feature';
import { RewardsPageActions } from '../../../economy/state/rewards.actions';
import { selectClaiming, selectConfirmingStake, selectContractToday, selectQuests } from '../../../economy/state/rewards.feature';
import { ActivitiesPageActions } from '../../state/activities.actions';
import {
  selectAllActivities,
  selectCompletingIds,
  selectCompletionStats,
  selectError,
  selectIsLoading,
  selectLevelUpInfo,
  selectRewardWithheld,
} from '../../state/activities.feature';
import { ActivityCardComponent } from '../activity-card/activity-card.component';

@Component({
  selector: 'app-daily-focus',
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
    DayStripComponent,
    DailyQuestsPanelComponent,
    DailyContractPanelComponent,
  ],
  templateUrl: './daily-focus.component.html',
  styleUrl: './daily-focus.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DailyFocusComponent implements OnInit {
  private readonly store = inject(Store);
  private readonly router = inject(Router);

  /** Hoy en UTC y el día que se está mirando: puede ser uno de los próximos para adelantar tareas. */
  readonly todayIso = todayUtc();
  readonly selectedDate = signal(this.todayIso);
  readonly isAhead = computed(() => this.selectedDate() !== this.todayIso);
  readonly dayText = computed(() => describeDay(this.selectedDate(), this.todayIso));
  readonly dayOfText = computed(() => describeDayOf(this.selectedDate(), this.todayIso));
  readonly activities$ = this.store.select(selectAllActivities);
  readonly isLoading$ = this.store.select(selectIsLoading);
  readonly completingIds$ = this.store.select(selectCompletingIds);
  readonly stats$ = this.store.select(selectCompletionStats);
  readonly error$ = this.store.select(selectError);
  readonly levelUpInfo$ = this.store.select(selectLevelUpInfo);
  readonly rewardWithheld$ = this.store.select(selectRewardWithheld);
  readonly user$ = this.store.select(selectUser);
  readonly quests$ = this.store.select(selectQuests);
  readonly claiming$ = this.store.select(selectClaiming);
  readonly contractToday$ = this.store.select(selectContractToday);
  readonly confirmingStake$ = this.store.select(selectConfirmingStake);
  readonly coinBalance$ = this.store.select(selectCoinBalance);

  ngOnInit(): void {
    this.store.dispatch(ActivitiesPageActions.enterDailyFocus({ date: this.todayIso }));
    this.store.dispatch(RewardsPageActions.loadQuests());
    this.store.dispatch(RewardsPageActions.loadContract());
  }

  askContract(stakeCoins: number): void {
    this.store.dispatch(RewardsPageActions.askContract({ stakeCoins }));
  }
  cancelContract(): void {
    this.store.dispatch(RewardsPageActions.cancelContract());
  }
  confirmContract(stakeCoins: number): void {
    this.store.dispatch(RewardsPageActions.confirmContract({ stakeCoins }));
  }
  claimContract(): void {
    this.store.dispatch(RewardsPageActions.claimContract());
  }

  claimQuest(code: QuestCode): void {
    this.store.dispatch(RewardsPageActions.claimQuest({ code }));
  }

  goToProjects(): void {
    void this.router.navigate(['/projects']);
  }

  selectDate(date: string): void {
    this.selectedDate.set(date);
    this.store.dispatch(ActivitiesPageActions.enterDailyFocus({ date }));
  }

  handleComplete(activityId: string, projectId: string, executionDate?: string): void {
    this.store.dispatch(
      ActivitiesPageActions.completeActivity({
        payload: {
          projectId,
          activityId,
          executionDate: executionDate ?? this.selectedDate(),
        },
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
