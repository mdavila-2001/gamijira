import { createActionGroup, emptyProps, props } from '@ngrx/store';
import {
  ActivityItem,
  CompleteActivityPayload,
  CompletionResponse,
  CreateActivityPayload,
} from '../../../core/models/activity.model';

export const ActivitiesPageActions = createActionGroup({
  source: 'Activities Page',
  events: {
    'Enter Project Workspace': props<{ projectId: string; date?: string }>(),
    'Enter Daily Focus': props<{ date?: string } | void>(),
    'Open Create Drawer': emptyProps(),
    'Close Create Drawer': emptyProps(),
    'Create Activity': props<{ payload: CreateActivityPayload }>(),
    'Complete Activity': props<{ payload: CompleteActivityPayload }>(),
    'Dismiss Level Up': emptyProps(),
    'Dismiss Error': emptyProps(),
  },
});

export const ActivitiesApiActions = createActionGroup({
  source: 'Activities API',
  events: {
    'Load Activities Success': props<{ activities: ActivityItem[] }>(),
    'Load Activities Failure': props<{ error: string }>(),
    'Create Activity Success': props<{ activity: ActivityItem }>(),
    'Create Activity Failure': props<{ error: string }>(),
    'Complete Activity Success': props<{ response: CompletionResponse }>(),
    'Complete Activity Failure': props<{ activityId: string; error: string }>(),
  },
});

