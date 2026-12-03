import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { Actions } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { of, Subject } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { AuthActions } from '../../../auth/state/auth.actions';
import {
  ProjectsApiActions,
  ProjectsPageActions,
} from '../../state/projects.actions';
import { ProjectsHubComponent } from './projects-hub.component';

describe('ProjectsHubComponent', () => {
  let component: ProjectsHubComponent;
  let fixture: ComponentFixture<ProjectsHubComponent>;
  let storeMock: {
    select: ReturnType<typeof vi.fn>;
    dispatch: ReturnType<typeof vi.fn>;
  };
  let router: Router;
  let actionsSubject: Subject<unknown>;

  beforeEach(async () => {
    actionsSubject = new Subject();
    storeMock = {
      select: vi.fn().mockReturnValue(of([])),
      dispatch: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [ProjectsHubComponent],
      providers: [
        provideRouter([]),
        { provide: Store, useValue: storeMock },
        { provide: Actions, useValue: actionsSubject },
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);

    fixture = TestBed.createComponent(ProjectsHubComponent);
    component = fixture.componentInstance;
  });

  it('Given component initialization, When ngOnInit runs, Then ProjectsPageActions.enter is dispatched', () => {
    fixture.detectChanges();
    expect(storeMock.dispatch).toHaveBeenCalledWith(ProjectsPageActions.enter());
  });

  it('Given a search query, When it changes, Then filteredProjects$ re-emits only the matching projects (regresión: antes no reaccionaba)', () => {
    const list = [
      { id: '1', name: 'Alfa Robot', description: null },
      { id: '2', name: 'Beta Huerto', description: 'jardín' },
    ];
    storeMock.select.mockReturnValue(of(list));
    const local = TestBed.createComponent(ProjectsHubComponent).componentInstance;
    const seen: string[][] = [];
    local.filteredProjects$.subscribe((p) => seen.push(p.map((x) => x.name)));
    TestBed.tick();
    expect(seen.at(-1)).toEqual(['Alfa Robot', 'Beta Huerto']);

    local.searchQuery.set('huerto');
    TestBed.tick();
    expect(seen.at(-1)).toEqual(['Beta Huerto']);

    local.searchQuery.set('JARDÍN'); // también busca en la descripción, sin distinguir mayúsculas
    TestBed.tick();
    expect(seen.at(-1)).toEqual(['Beta Huerto']);

    local.searchQuery.set('');
    TestBed.tick();
    expect(seen.at(-1)).toHaveLength(2);
  });

  it('Given openCreateModal call, Then isModalOpen is true', () => {
    component.openCreateModal();
    expect(component.isModalOpen()).toBe(true);
  });

  it('Given closeCreateModal call, Then isModalOpen is false and dismissError is dispatched', () => {
    component.isModalOpen.set(true);
    component.closeCreateModal();

    expect(component.isModalOpen()).toBe(false);
    expect(storeMock.dispatch).toHaveBeenCalledWith(
      ProjectsPageActions.dismissError()
    );
  });

  it('Given handleCreateProject call, Then ProjectsPageActions.createProject is dispatched with payload', () => {
    const payload = { name: 'Alpha Project' };
    component.handleCreateProject(payload);

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      ProjectsPageActions.createProject({ payload })
    );
  });

  it('Given createProjectSuccess action arrives, Then isModalOpen closes automatically', () => {
    component.isModalOpen.set(true);

    actionsSubject.next(
      ProjectsApiActions.createProjectSuccess({
        project: {
          id: '1',
          name: 'P',
          description: null,
          ownerId: 'u',
          myRole: 'OWNER',
          isArchived: false,
          membersCount: 1,
          createdAt: '2026-11-01',
        },
      })
    );

    expect(component.isModalOpen()).toBe(false);
  });

  it('Given handleSelectProject call, Then router navigates to /projects/:id', () => {
    component.handleSelectProject('proj-99');
    expect(router.navigate).toHaveBeenCalledWith(['/projects', 'proj-99']);
  });

  it('Given logout call, Then AuthActions.logout is dispatched', () => {
    component.logout();
    expect(storeMock.dispatch).toHaveBeenCalledWith(AuthActions.logout());
  });
});

