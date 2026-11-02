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
});

