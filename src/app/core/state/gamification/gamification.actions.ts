import { createActionGroup, props } from '@ngrx/store';
import { GamificationSettings } from '../../models/admin.model';

export const GamificationApiActions = createActionGroup({
  source: 'Gamification API',
  events: {
    'Load Settings Success': props<{ settings: GamificationSettings }>(),
    'Load Settings Failure': props<{ error: string }>(),
  },
});
