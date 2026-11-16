import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { CreateProjectPayload, Project, UpdateProjectPayload } from '../../../core/models/project.model';

export const ProjectsPageActions = createActionGroup({
  source: 'Projects Page',
  events: {
    Enter: emptyProps(),
    'Select Project': props<{ projectId: string }>(),
    'Create Project': props<{ payload: CreateProjectPayload }>(),
    'Update Project': props<{ projectId: string; payload: UpdateProjectPayload }>(),
    'Archive Project': props<{ projectId: string }>(),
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
    'Update Project Success': props<{ project: Project }>(),
    'Update Project Failure': props<{ error: string }>(),
    'Archive Project Success': props<{ projectId: string }>(),
    'Archive Project Failure': props<{ error: string }>(),
  },
});

