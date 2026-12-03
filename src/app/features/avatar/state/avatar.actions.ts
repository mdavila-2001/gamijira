import { createActionGroup, props } from '@ngrx/store';
import { AvatarConfig } from '../../../core/models/avatar.model';

export const AvatarPageActions = createActionGroup({
  source: 'Avatar Page',
  events: { Update: props<{ patch: Partial<AvatarConfig> }>() },
});

export const AvatarApiActions = createActionGroup({
  source: 'Avatar API',
  events: {
    'Load Success': props<{ config: AvatarConfig }>(),
    'Update Success': props<{ config: AvatarConfig }>(),
    Failure: props<{ error: string }>(),
  },
});
