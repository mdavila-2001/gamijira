import { createActionGroup, emptyProps, props } from '@ngrx/store';
import {
  ActivityItem,
  ActivityStatusResponse,
  CompleteActivityPayload,
  CompletionResponse,
  CreateActivityPayload,
  LogStatus,
  ProjectActivityItem,
  UpdateActivityPayload,
  UpdateActivityStatusPayload,
} from '../../../core/models/activity.model';

export const ActivitiesPageActions = createActionGroup({
  source: 'Activities Page',
  events: {
    'Enter Project Workspace': props<{ projectId: string; date?: string }>(),
    'Enter Daily Focus': props<{ date?: string }>(),
    'Load Project Activities': props<{ projectId: string }>(),
    'Open Create Drawer': emptyProps(),
    'Close Create Drawer': emptyProps(),
    'Create Activity': props<{ payload: CreateActivityPayload }>(),
    'Update Activity': props<{ projectId: string; activityId: string; payload: UpdateActivityPayload }>(),
    'Complete Activity': props<{ payload: CompleteActivityPayload }>(),
    'Move Activity': props<{ payload: UpdateActivityStatusPayload }>(),
    'Dismiss Level Up': emptyProps(),
    'Dismiss Reward Notice': emptyProps(),
    'Dismiss Error': emptyProps(),
  },
});

export const ActivitiesApiActions = createActionGroup({
  source: 'Activities API',
  events: {
    'Load Activities Success': props<{ activities: ActivityItem[] }>(),
    'Load Activities Failure': props<{ error: string }>(),
    'Load Project Activities Success': props<{ activities: ProjectActivityItem[] }>(),
    'Load Project Activities Failure': props<{ error: string }>(),
    'Create Activity Success': props<{ activity: ActivityItem }>(),
    'Create Activity Failure': props<{ error: string }>(),
    'Update Activity Success': props<{ activity: ActivityItem }>(),
    'Update Activity Failure': props<{ error: string }>(),
    'Move Activity Success': props<{ response: ActivityStatusResponse }>(),
    'Move Activity Failure': props<{ activityId: string; previousStatus: LogStatus; error: string }>(),
    'Complete Activity Success': props<{ response: CompletionResponse }>(),
    'Complete Activity Failure': props<{ activityId: string; error: string }>(),
  },
});

