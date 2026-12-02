import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { BossView, ClaimResult, QuestCode, QuestView } from '../../../core/models/rewards.model';

export const RewardsPageActions = createActionGroup({
  source: 'Rewards Page',
  events: {
    'Load Boss': props<{ projectId: string }>(),
    'Claim Boss': props<{ projectId: string }>(),
    'Load Quests': emptyProps(),
    'Claim Quest': props<{ code: QuestCode }>(),
    'Dismiss Error': emptyProps(),
  },
});

export const RewardsApiActions = createActionGroup({
  source: 'Rewards API',
  events: {
    'Load Boss Success': props<{ projectId: string; boss: BossView }>(),
    'Load Boss Failure': props<{ error: string }>(),
    'Claim Boss Success': props<{ result: ClaimResult }>(),
    'Load Quests Success': props<{ quests: QuestView[] }>(),
    'Load Quests Failure': props<{ error: string }>(),
    'Claim Quest Success': props<{ code: QuestCode; result: ClaimResult }>(),
    'Claim Failure': props<{ error: string }>(),
  },
});
