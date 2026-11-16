import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import {
  AddMemberPayload,
  CreateProjectPayload,
  Project,
  ProjectMember,
  UpdateProjectPayload,
  UserSearchItem,
} from '../../../core/models/project.model';

@Injectable({
  providedIn: 'root',
})
export class ProjectsService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = '/api/v1/projects';

  getProjects(): Observable<Project[]> {
    return this.http.get<Project[]>(this.apiUrl);
  }

  getProjectById(id: string): Observable<Project> {
    return this.http.get<Project>(`${this.apiUrl}/${id}`);
  }

  createProject(payload: CreateProjectPayload): Observable<Project> {
    return this.http.post<Project>(this.apiUrl, payload);
  }

  updateProject(id: string, payload: UpdateProjectPayload): Observable<Project> {
    return this.http.patch<Project>(`${this.apiUrl}/${id}`, payload);
  }

  addMember(projectId: string, payload: AddMemberPayload): Observable<ProjectMember> {
    return this.http.post<ProjectMember>(`${this.apiUrl}/${projectId}/members`, payload);
  }

  removeMember(projectId: string, userId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${projectId}/members/${userId}`);
  }

  searchUsers(search?: string): Observable<UserSearchItem[]> {
    const query = search?.trim() ? `?search=${encodeURIComponent(search.trim())}` : '';
    return this.http.get<UserSearchItem[]>(`/api/v1/users${query}`);
  }
}

