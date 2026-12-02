import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { CompanionSummary, RestDayResult } from '../../../core/models/companion.model';

export const CompanionPageActions = createActionGroup({
  source: 'Companion Page',
  events: {
    Load: emptyProps(),
    'Ask Rest Day': emptyProps(),
    'Cancel Rest Day': emptyProps(),
    'Confirm Rest Day': emptyProps(),
    'Dismiss Error': emptyProps(),
  },
});

export const CompanionApiActions = createActionGroup({
  source: 'Companion API',
  events: {
    'Load Success': props<{ summary: CompanionSummary }>(),
    'Load Failure': props<{ error: string }>(),
    'Rest Day Scheduled': props<{ result: RestDayResult }>(),
    'Rest Day Failure': props<{ error: string }>(),
  },
});
