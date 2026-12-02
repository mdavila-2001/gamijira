import { TestBed } from '@angular/core/testing';
import { Router, UrlTree } from '@angular/router';
import { provideMockStore } from '@ngrx/store/testing';
import { firstValueFrom, Observable } from 'rxjs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { selectUser } from '../../features/auth/state/auth.feature';
import { adminGuard } from './admin.guard';

function run(user: unknown): Promise<boolean | UrlTree> {
  const tree = { redirected: '/projects' } as unknown as UrlTree;
  TestBed.configureTestingModule({
    providers: [
      provideMockStore({ selectors: [{ selector: selectUser, value: user }] }),
      { provide: Router, useValue: { createUrlTree: vi.fn().mockReturnValue(tree) } },
    ],
  });
  const result = TestBed.runInInjectionContext(() => adminGuard({} as never, {} as never));
  return firstValueFrom(result as Observable<boolean | UrlTree>);
}

describe('adminGuard', () => {
  // Los selectores fijados con provideMockStore son globales: sin esto se filtran a otros archivos de pruebas.
  afterEach(() => {
    selectUser.clearResult();
  });

  it('lets SUPER_ADMIN users in', async () => {
    await expect(run({ id: 'a', systemRole: 'SUPER_ADMIN' })).resolves.toBe(true);
  });

  it('redirects regular users and anonymous visitors to /projects', async () => {
    await expect(run({ id: 'b', systemRole: 'USER' })).resolves.toEqual({ redirected: '/projects' });
    TestBed.resetTestingModule();
    await expect(run(null)).resolves.toEqual({ redirected: '/projects' });
  });
});
