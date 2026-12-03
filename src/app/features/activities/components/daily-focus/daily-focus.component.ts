import { AsyncPipe, CommonModule, DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  inject,
  OnInit,
} from '@angular/core';
import { Store } from '@ngrx/store';
import { QuestCode } from '../../../../core/models/rewards.model';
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
    DatePipe,
    PageHeaderComponent,
    AlertComponent,
    EmptyStateComponent,
    ButtonComponent,
    IconComponent,
    ProgressBarComponent,
    ActivityCardComponent,
    DailyQuestsPanelComponent,
    DailyContractPanelComponent,
  ],
  templateUrl: './daily-focus.component.html',
  styleUrl: './daily-focus.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DailyFocusComponent implements OnInit {
  private readonly store = inject(Store);

  readonly today = new Date();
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
    this.store.dispatch(ActivitiesPageActions.enterDailyFocus());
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

  handleComplete(activityId: string, projectId: string): void {
    this.store.dispatch(
      ActivitiesPageActions.completeActivity({
        payload: {
          projectId,
          activityId,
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
