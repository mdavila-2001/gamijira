import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { CreateProjectPayload, Project } from '../../../core/models/project.model';

export const ProjectsPageActions = createActionGroup({
  source: 'Projects Page',
  events: {
    Enter: emptyProps(),
    'Select Project': props<{ projectId: string }>(),
    'Create Project': props<{ payload: CreateProjectPayload }>(),
    'Dismiss Error': emptyProps(),
  },
});

export const ProjectsApiActions = createActionGroup({
  source: 'Projects API',
  events: {
    'Load Projects Success': props<{ projects: Project[] }>(),
    'Load Projects Failure': props<{ error: string }>(),
    'Create Project Success': props<{ project: Project }>(),
    'Create Project Failure': props<{ error: string }>(),
  },
});

