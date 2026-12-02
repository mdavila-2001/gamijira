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
    // Cierre de jornada: pantalla serena, fuera del ruido del tablero. Va antes de `focus/:id`.
    path: 'focus/camp',
    canActivate: [authGuard, nonAdminGuard],
    loadComponent: () =>
      import('./features/companion/components/camp-page/camp-page.component').then((m) => m.CampPageComponent),
  },
  {
    // Pantalla completa, fuera del menú y del tablero: el enfoque protege la concentración.
    path: 'focus/:id',
    canActivate: [authGuard, nonAdminGuard],
    loadComponent: () =>
      import('./features/focus/components/focus-page/focus-page.component').then((m) => m.FocusPageComponent),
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
    path: '',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./shared/components/organisms/app-shell/app-shell.component').then(
        (m) => m.AppShellComponent
      ),
    children: [
      {
        path: 'projects',
        canActivate: [nonAdminGuard],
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
        canActivate: [nonAdminGuard],
        loadComponent: () =>
          import(
            './features/activities/components/workspace-activities/workspace-activities.component'
          ).then((m) => m.WorkspaceActivitiesComponent),
      },
      {
        path: 'projects/:id/reports',
        canActivate: [nonAdminGuard],
        loadComponent: () =>
          import(
            './features/reports/components/project-reports-container/project-reports-container.component'
          ).then((m) => m.ProjectReportsContainerComponent),
      },
      {
        path: 'my-activities',
        canActivate: [nonAdminGuard],
        loadComponent: () =>
          import(
            './features/activities/components/daily-focus/daily-focus.component'
          ).then((m) => m.DailyFocusComponent),
      },
      {
        path: 'profile',
        canActivate: [nonAdminGuard],
        loadComponent: () =>
          import('./features/profile/components/profile-page/profile-page.component').then((m) => m.ProfilePageComponent),
      },
      {
        path: 'shop',
        canActivate: [nonAdminGuard],
        loadComponent: () =>
          import('./features/shop/components/shop-page/shop-page.component').then((m) => m.ShopPageComponent),
      },
      {
        path: 'admin',
        canActivate: [adminGuard],
        loadComponent: () =>
          import('./features/admin/components/admin-page/admin-page.component').then(
            (m) => m.AdminPageComponent
          ),
        children: [
          {
            path: '',
            pathMatch: 'full',
            redirectTo: 'stats',
          },
          {
            path: 'stats',
            loadComponent: () =>
              import(
                './features/admin/components/admin-stats/admin-stats.component'
              ).then((m) => m.AdminStatsComponent),
          },
          {
            path: 'users',
            loadComponent: () =>
              import(
                './features/admin/components/admin-users/admin-users.component'
              ).then((m) => m.AdminUsersComponent),
          },
          {
            path: 'activities',
            loadComponent: () =>
              import(
                './features/admin/components/admin-activities/admin-activities.component'
              ).then((m) => m.AdminActivitiesComponent),
          },
          {
            path: 'rules',
            loadComponent: () =>
              import(
                './features/admin/components/admin-rules/admin-rules.component'
              ).then((m) => m.AdminRulesComponent),
          },
        ],
      },
    ],
  },
  {
    path: '**',
    redirectTo: 'projects',
  },
];

export const appRoutes = routes;
