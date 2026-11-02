import { createEntityAdapter, EntityState } from '@ngrx/entity';
import { Project } from '../../../core/models/project.model';

export interface ProjectsState extends EntityState<Project> {
  selectedProjectId: string | null;
  isLoading: boolean;
  isSubmitting: boolean;
  error: string | null;
}

export const projectAdapter = createEntityAdapter<Project>({
  selectId: (project: Project) => project.id,
  sortComparer: (a, b) =>
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
});

export const initialProjectsState: ProjectsState = projectAdapter.getInitialState({
  selectedProjectId: null,
  isLoading: false,
  isSubmitting: false,
  error: null,
});

