import { createActionGroup, emptyProps, props } from '@ngrx/store';
import {
  AddMemberPayload,
  ProjectMember,
  UserSearchItem,
} from '../../../core/models/project.model';

export const MembersPageActions = createActionGroup({
  source: 'Project Members Page',
  events: {
    'Load Members': props<{ projectId: string }>(),
    'Search Users': props<{ term: string }>(),
    'Clear Search': emptyProps(),
    'Add Member': props<{ projectId: string; payload: AddMemberPayload }>(),
    'Remove Member': props<{ projectId: string; userId: string }>(),
    'Dismiss Error': emptyProps(),
  },
});

export const MembersApiActions = createActionGroup({
  source: 'Project Members API',
  events: {
    'Load Members Success': props<{
      projectId: string;
      projectName: string;
      members: ProjectMember[];
    }>(),
    'Load Members Failure': props<{ error: string }>(),
    'Search Users Success': props<{ users: UserSearchItem[] }>(),
    'Search Users Failure': emptyProps(),
    'Change Members Success': props<{ projectId: string }>(),
    'Change Members Failure': props<{ error: string }>(),
  },
});
