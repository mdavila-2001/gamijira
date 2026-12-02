import { TestBed } from '@angular/core/testing';
import { Router, UrlTree } from '@angular/router';
import { provideMockStore } from '@ngrx/store/testing';
import { firstValueFrom, Observable } from 'rxjs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { selectUser } from '../../features/auth/state/auth.feature';
import { nonAdminGuard } from './non-admin.guard';

function run(user: unknown): Promise<boolean | UrlTree> {
  const tree = { redirected: '/admin' } as unknown as UrlTree;
  TestBed.configureTestingModule({
    providers: [
      provideMockStore({ selectors: [{ selector: selectUser, value: user }] }),
      { provide: Router, useValue: { createUrlTree: vi.fn().mockReturnValue(tree) } },
    ],
  });
  const result = TestBed.runInInjectionContext(() => nonAdminGuard({} as never, {} as never));
  return firstValueFrom(result as Observable<boolean | UrlTree>);
}

describe('nonAdminGuard', () => {
  // Los selectores fijados con provideMockStore son globales: sin esto se filtran a otros archivos de pruebas.
  afterEach(() => {
    selectUser.clearResult();
  });

  it('redirects SUPER_ADMIN users to /admin', async () => {
    await expect(run({ id: 'a', systemRole: 'SUPER_ADMIN' })).resolves.toEqual({ redirected: '/admin' });
  });

  it('lets regular users through', async () => {
    await expect(run({ id: 'b', systemRole: 'USER' })).resolves.toBe(true);
    TestBed.resetTestingModule();
    await expect(run(null)).resolves.toBe(true);
  });
});
