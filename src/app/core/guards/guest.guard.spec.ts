import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { Store } from '@ngrx/store';
import { firstValueFrom, isObservable, of } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { selectIsAuthenticated, selectUser } from '../../features/auth/state/auth.feature';
import { guestGuard } from './guest.guard';

describe('guestGuard', () => {
  let routerMock: {
    createUrlTree: ReturnType<typeof vi.fn>;
  };
  let storeMock: {
    select: ReturnType<typeof vi.fn>;
  };

  const dummyRoute = {} as ActivatedRouteSnapshot;
  const dummyState = {} as RouterStateSnapshot;

  beforeEach(() => {
    routerMock = {
      createUrlTree: vi.fn(),
    };
    storeMock = {
      select: vi.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        { provide: Router, useValue: routerMock },
        { provide: Store, useValue: storeMock },
      ],
    });
  });

  it('Given user is authenticated, When guestGuard executes, Then it returns UrlTree pointing to /projects', async () => {
    const mockUrlTree = {} as UrlTree;
    routerMock.createUrlTree.mockReturnValue(mockUrlTree);
    storeMock.select.mockImplementation((selector) => {
      if (selector === selectIsAuthenticated) {
        return of(true);
      }
      return of(null);
    });

    await TestBed.runInInjectionContext(async () => {
      const guardResult = guestGuard(dummyRoute, dummyState);
      const result = isObservable(guardResult) ? await firstValueFrom(guardResult) : guardResult;
      expect(result).toBe(mockUrlTree);
      expect(routerMock.createUrlTree).toHaveBeenCalledWith(['/projects']);
    });
  });

  it('Given user is authenticated as SUPER_ADMIN, When guestGuard executes, Then it returns UrlTree pointing to /admin', async () => {
    const mockUrlTree = {} as UrlTree;
    routerMock.createUrlTree.mockReturnValue(mockUrlTree);
    storeMock.select.mockImplementation((selector) => {
      if (selector === selectIsAuthenticated) {
        return of(true);
      }
      if (selector === selectUser) {
        return of({ id: 'admin-1', systemRole: 'SUPER_ADMIN' });
      }
      return of(null);
    });

    await TestBed.runInInjectionContext(async () => {
      const guardResult = guestGuard(dummyRoute, dummyState);
      const result = isObservable(guardResult) ? await firstValueFrom(guardResult) : guardResult;
      expect(result).toBe(mockUrlTree);
      expect(routerMock.createUrlTree).toHaveBeenCalledWith(['/admin']);
    });
  });

  it('Given user is not authenticated, When guestGuard executes, Then it returns true', async () => {
    storeMock.select.mockImplementation((selector) => {
      if (selector === selectIsAuthenticated) {
        return of(false);
      }
      return of(null);
    });

    await TestBed.runInInjectionContext(async () => {
      const guardResult = guestGuard(dummyRoute, dummyState);
      const result = isObservable(guardResult) ? await firstValueFrom(guardResult) : guardResult;
      expect(result).toBe(true);
      expect(routerMock.createUrlTree).not.toHaveBeenCalled();
    });
  });
});
