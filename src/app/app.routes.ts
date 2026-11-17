import { Routes } from '@angular/router';
import { adminGuard } from './core/guards/admin.guard';
import { authGuard } from './core/guards/auth.guard';
import { guestGuard } from './core/guards/guest.guard';
import { nonAdminGuard } from './core/guards/non-admin.guard';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'projects',
  },
  {
    path: 'auth/login',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./features/auth/components/login/login.component').then(
        (m) => m.LoginComponent
      ),
  },
  {
    path: 'auth/register',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./features/auth/components/register/register.component').then(
        (m) => m.RegisterComponent
      ),
  },
  {
    path: 'projects',
    canActivate: [authGuard, nonAdminGuard],
    children: [
      {
        path: '',
        loadComponent: () =>
          import(
            './features/projects/components/projects-hub/projects-hub.component'
          ).then((m) => m.ProjectsHubComponent),
      },
    ],
  },
  {
    path: 'projects/:id',
    pathMatch: 'full',
    redirectTo: 'projects/:id/activities',
  },
  {
    path: 'projects/:id/activities',
    canActivate: [authGuard, nonAdminGuard],
    loadComponent: () =>
      import(
        './features/activities/components/workspace-activities/workspace-activities.component'
      ).then((m) => m.WorkspaceActivitiesComponent),
  },
  {
    path: 'projects/:id/reports',
    canActivate: [authGuard, nonAdminGuard],
    loadComponent: () =>
      import(
        './features/reports/components/project-reports-container/project-reports-container.component'
      ).then((m) => m.ProjectReportsContainerComponent),
  },
  {
    path: 'my-activities',
    canActivate: [authGuard, nonAdminGuard],
    loadComponent: () =>
      import(
        './features/activities/components/daily-focus/daily-focus.component'
      ).then((m) => m.DailyFocusComponent),
  },
  {
    path: 'admin',
    canActivate: [authGuard, adminGuard],
    loadComponent: () =>
      import('./features/admin/components/admin-page/admin-page.component').then(
        (m) => m.AdminPageComponent
      ),
  },
  {
    path: '**',
    redirectTo: 'projects',
  },
];

export const appRoutes = routes;
