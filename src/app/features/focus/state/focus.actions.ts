import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { FocusCompletion, FocusSession } from '../../../core/models/companion.model';

export const FocusPageActions = createActionGroup({
  source: 'Focus Page',
  events: {
    Start: props<{ minutes: number }>(),
    Enter: props<{ id: string }>(),
    Leave: emptyProps(),
    Tick: props<{ now: number }>(),
    Complete: emptyProps(),
    'Ask Abandon': emptyProps(),
    'Cancel Abandon': emptyProps(),
    'Confirm Abandon': emptyProps(),
    'Dismiss Error': emptyProps(),
  },
});

export const FocusApiActions = createActionGroup({
  source: 'Focus API',
  events: {
    'Started': props<{ session: FocusSession }>(),
    'Loaded': props<{ session: FocusSession }>(),
    'Completed': props<{ completion: FocusCompletion }>(),
    'Abandoned': props<{ session: FocusSession }>(),
    Failure: props<{ error: string }>(),
  },
});
