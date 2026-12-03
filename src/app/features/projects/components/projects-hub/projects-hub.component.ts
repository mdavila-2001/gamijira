import { AsyncPipe, CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { takeUntilDestroyed, toObservable, toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { combineLatest, map } from 'rxjs';
import { CreateProjectPayload, Project } from '../../../../core/models/project.model';
import { ProjectsViewMode, UiActions } from '../../../../core/state/ui/ui.actions';
import { selectProjectsViewMode } from '../../../../core/state/ui/ui.feature';
import { ButtonComponent } from '../../../../shared/components/atoms/button/button.component';
import { IconComponent } from '../../../../shared/components/atoms/icon/icon.component';
import { AlertComponent } from '../../../../shared/components/molecules/alert/alert.component';
import { EmptyStateComponent } from '../../../../shared/components/molecules/empty-state/empty-state.component';
import { PageHeaderComponent } from '../../../../shared/components/molecules/page-header/page-header.component';
import { AuthActions } from '../../../auth/state/auth.actions';
import { selectUser } from '../../../auth/state/auth.feature';
import {
  ProjectsApiActions,
  ProjectsPageActions,
} from '../../state/projects.actions';
import {
  selectAllProjects,
  selectError,
  selectIsLoading,
  selectIsSubmitting,
} from '../../state/projects.feature';
import { CreateProjectModalComponent } from '../create-project-modal/create-project-modal.component';
import { ProjectCardComponent } from '../project-card/project-card.component';

@Component({
  selector: 'app-projects-hub',
  standalone: true,
  imports: [
    CommonModule,
    AsyncPipe,
    FormsModule,
    PageHeaderComponent,
    AlertComponent,
    EmptyStateComponent,
    ButtonComponent,
    IconComponent,
    ProjectCardComponent,
    CreateProjectModalComponent,
  ],
  templateUrl: './projects-hub.component.html',
  styleUrl: './projects-hub.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectsHubComponent implements OnInit {
  private readonly store = inject(Store);
  private readonly router = inject(Router);
  private readonly actions$ = inject(Actions);

  readonly projects$ = this.store.select(selectAllProjects);
  readonly isLoading$ = this.store.select(selectIsLoading);
  readonly isSubmitting$ = this.store.select(selectIsSubmitting);
  readonly error$ = this.store.select(selectError);
  readonly user$ = this.store.select(selectUser);

  readonly isModalOpen = signal(false);
  readonly editingProject = signal<Project | null>(null);
  readonly searchQuery = signal('');
  // La vista viene del store (que la guarda en localStorage): una señal local volvía a 'list' en cada recarga.
  readonly viewMode = toSignal(this.store.select(selectProjectsViewMode), { initialValue: 'list' as ProjectsViewMode });

  // Se combina con la señal: leerla dentro de un `map` sobre projects$ no recalcula al escribir en el filtro.
  readonly filteredProjects$ = combineLatest([this.projects$, toObservable(this.searchQuery)]).pipe(
    map(([projects, query]) => {
      const q = query.trim().toLowerCase();
      if (!q) return projects;
      return projects.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          (p.description ?? '').toLowerCase().includes(q)
      );
    })
  );

  constructor() {
    this.actions$
      .pipe(
        ofType(ProjectsApiActions.createProjectSuccess, ProjectsApiActions.updateProjectSuccess),
        takeUntilDestroyed()
      )
      .subscribe(() => {
        this.isModalOpen.set(false);
        this.editingProject.set(null);
      });
  }

  ngOnInit(): void {
    this.store.dispatch(ProjectsPageActions.enter());
  }

  setViewMode(mode: ProjectsViewMode): void {
    this.store.dispatch(UiActions.setProjectsViewMode({ mode }));
  }

  openCreateModal(): void {
    this.editingProject.set(null);
    this.isModalOpen.set(true);
  }

  closeCreateModal(): void {
    this.isModalOpen.set(false);
    this.editingProject.set(null);
    this.store.dispatch(ProjectsPageActions.dismissError());
  }

  handleCreateProject(payload: CreateProjectPayload): void {
    this.store.dispatch(ProjectsPageActions.createProject({ payload }));
  }

  handleEditProject(project: Project): void {
    this.store.dispatch(ProjectsPageActions.dismissError());
    this.editingProject.set(project);
    this.isModalOpen.set(true);
  }

  handleUpdateProject(payload: CreateProjectPayload): void {
    const project = this.editingProject();
    if (!project) return;
    this.store.dispatch(ProjectsPageActions.updateProject({ projectId: project.id, payload }));
  }

  handleArchiveProject(project: Project): void {
    if (!window.confirm(`¿Archivar el proyecto "${project.name}"? Dejará de aparecer en tu lista.`)) {
      return;
    }
    this.store.dispatch(ProjectsPageActions.archiveProject({ projectId: project.id }));
  }

  handleSelectProject(id: string): void {
    this.router.navigate(['/projects', id]);
  }

  logout(): void {
    this.store.dispatch(AuthActions.logout());
  }
}
