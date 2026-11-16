import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { Project } from '../../../../core/models/project.model';
import { ProjectCardComponent } from './project-card.component';

describe('ProjectCardComponent', () => {
  let component: ProjectCardComponent;
  let fixture: ComponentFixture<ProjectCardComponent>;

  const mockProject: Project = {
    id: 'proj-123',
    name: 'Frontend Hub',
    description: 'Workspace for Angular frontend',
    ownerId: 'user-1',
    myRole: 'OWNER',
    isArchived: false,
    membersCount: 4,
    completedTasksCount: 6,
    totalTasksCount: 10,
    createdAt: '2026-11-01T10:00:00.000Z',
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProjectCardComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ProjectCardComponent);
    component = fixture.componentInstance;
    component.project = mockProject;
    fixture.detectChanges();
  });

  it('Given project @Input, When card is clicked, Then select @Output emits the project ID', () => {
    let emittedId: string | null = null;
    component.select.subscribe((id) => (emittedId = id));

    const cardEl: HTMLElement = fixture.nativeElement.querySelector('.project-card');
    cardEl.click();

    expect(emittedId).toBe('proj-123');
  });

  it('Given project with tasks, Then progressPercentage calculates correctly', () => {
    expect(component.progressPercentage).toBe(60);

    component.project = {
      ...mockProject,
      completedTasksCount: 0,
      totalTasksCount: 0,
    };
    expect(component.progressPercentage).toBe(0);
  });

  it('Given OWNER role, Then OWNER badge is rendered', () => {
    const badgeEl: HTMLElement | null =
      fixture.nativeElement.querySelector('.badge-owner');
    expect(badgeEl?.textContent?.trim()).toBe('Owner');
  });
  it('Given OWNER role, When Editar and Archivar are clicked, Then edit and archive emit the project without selecting it', () => {
    const edited: Project[] = [];
    const archived: Project[] = [];
    let selected = false;
    component.edit.subscribe((p) => edited.push(p));
    component.archive.subscribe((p) => archived.push(p));
    component.select.subscribe(() => (selected = true));

    const root: HTMLElement = fixture.nativeElement;
    (root.querySelector('[data-testid="edit-project"]') as HTMLButtonElement).click();
    (root.querySelector('[data-testid="archive-project"]') as HTMLButtonElement).click();

    expect(edited).toEqual([mockProject]);
    expect(archived).toEqual([mockProject]);
    expect(selected).toBe(false);
  });

  it('Given a non-owner role, When rendered, Then edit and archive actions are hidden', () => {
    component.project = { ...mockProject, myRole: 'MEMBER' };
    fixture.componentRef.changeDetectorRef.markForCheck();
    const other = TestBed.createComponent(ProjectCardComponent);
    other.componentInstance.project = { ...mockProject, myRole: 'MEMBER' };
    other.detectChanges();

    const root: HTMLElement = other.nativeElement;
    expect(root.querySelector('[data-testid="edit-project"]')).toBeNull();
    expect(root.querySelector('[data-testid="archive-project"]')).toBeNull();
  });
});

