import { createActionGroup, emptyProps, props } from '@ngrx/store';
import {
  AdminActivity,
  AdminStats,
  AdminUser,
  GamificationSettings,
} from '../../../core/models/admin.model';
import { SystemRole } from '../../../core/models/user.model';

export const AdminPageActions = createActionGroup({
  source: 'Admin Page',
  events: {
    Enter: emptyProps(),
    'Search Users': props<{ search: string }>(),
    'Search Activities': props<{ search: string }>(),
    'Adjust Xp': props<{ userId: string; delta: number; reason: string }>(),
    'Set Role': props<{ userId: string; systemRole: SystemRole }>(),
    'Update Activity Xp': props<{ activityId: string; xpReward: number }>(),
    'Save Settings': props<{ settings: GamificationSettings }>(),
    'Dismiss Feedback': emptyProps(),
  },
});

export const AdminApiActions = createActionGroup({
  source: 'Admin API',
  events: {
    'Load Users Success': props<{ users: AdminUser[] }>(),
    'Load Activities Success': props<{ activities: AdminActivity[] }>(),
    'Load Settings Success': props<{ settings: GamificationSettings }>(),
    'Load Stats Success': props<{ stats: AdminStats }>(),
    'Adjust Xp Success': props<{ user: AdminUser }>(),
    'Set Role Success': props<{ user: AdminUser }>(),
    'Update Activity Xp Success': props<{ activity: AdminActivity }>(),
    'Save Settings Success': props<{ settings: GamificationSettings }>(),
    'Request Failure': props<{ error: string }>(),
  },
});
