import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { ProfileSummary } from '../../../core/models/profile.model';
import { WalletMovement } from '../../../core/models/wallet.model';

export const ProfilePageActions = createActionGroup({
  source: 'Profile Page',
  events: { Enter: emptyProps() },
});

export const ProfileApiActions = createActionGroup({
  source: 'Profile API',
  events: {
    'Load Success': props<{ summary: ProfileSummary; transactions: WalletMovement[] }>(),
    'Load Failure': props<{ error: string }>(),
  },
});
