import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import {
  AddMemberPayload,
  CreateProjectPayload,
  Project,
  ProjectMember,
} from '../../../core/models/project.model';
import { ProjectsService } from './projects.service';

describe('ProjectsService', () => {
  let service: ProjectsService;
  let httpTesting: HttpTestingController;

  const mockProject: Project = {
    id: 'proj-1',
    name: 'GamiJira Core',
    description: 'Main project',
    ownerId: 'user-1',
    myRole: 'OWNER',
    isArchived: false,
    membersCount: 3,
    completedTasksCount: 5,
    totalTasksCount: 10,
    createdAt: '2026-11-01T10:00:00.000Z',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ProjectsService,
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });

    service = TestBed.inject(ProjectsService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('getProjects() should issue a GET request to /api/v1/projects', () => {
    service.getProjects().subscribe((projects) => {
      expect(projects).toEqual([mockProject]);
    });

    const req = httpTesting.expectOne('/api/v1/projects');
    expect(req.request.method).toBe('GET');
    req.flush([mockProject]);
  });

  it('getProjectById() should issue a GET request to /api/v1/projects/:id', () => {
    service.getProjectById('proj-1').subscribe((project) => {
      expect(project).toEqual(mockProject);
    });

    const req = httpTesting.expectOne('/api/v1/projects/proj-1');
    expect(req.request.method).toBe('GET');
    req.flush(mockProject);
  });

  it('createProject() should issue a POST request to /api/v1/projects', () => {
    const payload: CreateProjectPayload = {
      name: 'New Project',
      description: 'Desc',
    };

    service.createProject(payload).subscribe((project) => {
      expect(project).toEqual(mockProject);
    });

    const req = httpTesting.expectOne('/api/v1/projects');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(payload);
    req.flush(mockProject);
  });

  it('addMember() should issue a POST request to /api/v1/projects/:id/members', () => {
    const payload: AddMemberPayload = { userId: 'user-2', role: 'MEMBER' };
    const mockMember: ProjectMember = {
      id: 'mem-1',
      projectId: 'proj-1',
      userId: 'user-2',
      role: 'MEMBER',
      joinedAt: '2026-11-01T12:00:00.000Z',
    };

    service.addMember('proj-1', payload).subscribe((res) => {
      expect(res).toEqual(mockMember);
    });

    const req = httpTesting.expectOne('/api/v1/projects/proj-1/members');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(payload);
    req.flush(mockMember);
  });

  it('removeMember() should issue a DELETE request to /api/v1/projects/:id/members/:userId', () => {
    service.removeMember('proj-1', 'user-2').subscribe();

    const req = httpTesting.expectOne('/api/v1/projects/proj-1/members/user-2');
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });
});

