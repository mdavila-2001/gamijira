import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { CompanionSummary } from '../../../core/models/companion.model';

export const CompanionPageActions = createActionGroup({
  source: 'Companion Page',
  events: { Load: emptyProps() },
});

export const CompanionApiActions = createActionGroup({
  source: 'Companion API',
  events: {
    'Load Success': props<{ summary: CompanionSummary }>(),
    'Load Failure': props<{ error: string }>(),
  },
});
