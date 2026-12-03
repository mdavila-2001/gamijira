import { expect, test } from '@playwright/test';
import {
  apiAddMember, apiComplete, apiCreateDaily, apiCreateOnce, apiCreateProject, apiUser, DEMO_PASSWORD,
  db, shot, uiLoginOk, uiLogin, utcDay,
} from './support/helpers';

const API = '/api/v1';

test.describe('Perfil', () => {
  test('ficha con nivel, monedas, maestrías y libro contable', async ({ page, request }, info) => {
    const { user, session } = await apiUser(request, 'prof');
    const pid = await apiCreateProject(request, session, 'Ficha');
    const id = await apiCreateDaily(request, session, pid, 'Para el libro');
    await apiComplete(request, session, pid, id);
    await uiLoginOk(page, user.email);
    await page.getByTestId('nav-profile').click();
    await expect(page.getByTestId('profile-sheet')).toBeVisible();
    await expect(page.getByTestId('profile-level')).toBeVisible();
    await expect(page.getByTestId('profile-coins')).toBeVisible();
    await expect(page.getByTestId('mastery-CONSISTENCY')).toBeVisible();
    await expect(page.getByTestId('ledger-row').first()).toBeVisible();
    await shot(page, info, 'ficha');
  });

  test('usuario nuevo: libro vacío con invitación a actuar', async ({ page, request }) => {
    const { user } = await apiUser(request, 'profvac');
    await uiLoginOk(page, user.email);
    await page.goto('/profile');
    await expect(page.getByTestId('ledger-empty')).toBeVisible();
  });
});

test.describe('Reportes', () => {
  test('KPIs y contribuciones de un proyecto propio', async ({ page, request }, info) => {
    const { user, session } = await apiUser(request, 'rep');
    const pid = await apiCreateProject(request, session, 'Reporte Propio');
    const id = await apiCreateDaily(request, session, pid, 'Diaria reporte');
    await apiComplete(request, session, pid, id);
    await uiLoginOk(page, user.email);
    await page.goto(`/projects/${pid}/reports`);
    await expect(page.getByText('Reportes del Proyecto')).toBeVisible();
    await shot(page, info, 'reportes');
    const summary = await request.get(`${API}/projects/${pid}/reports/summary`, { headers: session.headers });
    expect(summary.status()).toBe(200);
    const s = (await summary.json()) as { completedTasks: number; completionPercentage: number; restExcusedTasks: number };
    expect(s.completedTasks).toBe(1);
    expect(s.completionPercentage).toBe(100);
    expect(s.restExcusedTasks).toBe(0);
  });

  test('el día de descanso excusa lo pendiente sin falsear el cumplimiento', async ({ page, request }, info) => {
    const { user, session } = await apiUser(request, 'excu');
    const pid = await apiCreateProject(request, session, 'Descanso Justo');
    await apiCreateOnce(request, session, pid, 'Entrega pasada', utcDay(-3));
    db('pastlog', user.email, utcDay(-3));
    db('rest', user.email, utcDay(-3));
    const res = await request.get(`${API}/projects/${pid}/reports/summary`, { headers: session.headers });
    const s = (await res.json()) as { restExcusedTasks: number; pendingTasks: number };
    expect(s.restExcusedTasks).toBeGreaterThanOrEqual(1);
    expect(s.pendingTasks).toBe(0);
    await uiLoginOk(page, user.email);
    await page.goto(`/projects/${pid}/reports`);
    await expect(page.getByTestId('rest-excused-note')).toBeVisible();
    await shot(page, info, 'excusadas');
  });

  test('rango de fechas inválido → 400 y exceder 90 días → 400', async ({ request }) => {
    const { session } = await apiUser(request, 'rng');
    const pid = await apiCreateProject(request, session, 'Rangos');
    const inv = await request.get(`${API}/projects/${pid}/reports/trends?from=${utcDay(0)}&to=${utcDay(-5)}`, { headers: session.headers });
    expect(inv.status()).toBe(400);
    const big = await request.get(`${API}/projects/${pid}/reports/trends?from=${utcDay(-200)}&to=${utcDay(0)}`, { headers: session.headers });
    expect(big.status()).toBe(400);
  });

  test('un no miembro no puede ver los reportes', async ({ request }) => {
    const owner = await apiUser(request, 'repo');
    const other = await apiUser(request, 'repx');
    const pid = await apiCreateProject(request, owner.session, 'Privado');
    const res = await request.get(`${API}/projects/${pid}/reports/summary`, { headers: other.session.headers });
    expect(res.status()).toBeGreaterThanOrEqual(403);
  });

  test('avatares de miembros en reportes y proyecto', async ({ request }) => {
    const owner = await apiUser(request, 'avo');
    const mate = await apiUser(request, 'avm');
    const pid = await apiCreateProject(request, owner.session, 'Equipo');
    await apiAddMember(request, owner.session, pid, mate.session.userId, 'MEMBER');
    const detail = (await (await request.get(`${API}/projects/${pid}`, { headers: owner.session.headers })).json()) as {
      members: { user: { avatarLoadout?: unknown } }[];
    };
    expect(detail.members).toHaveLength(2);
    for (const m of detail.members) expect(m.user.avatarLoadout).toBeTruthy();
    const contrib = (await (await request.get(`${API}/projects/${pid}/reports/members`, { headers: owner.session.headers })).json()) as {
      avatarLoadout?: unknown;
    }[];
    expect(contrib).toHaveLength(2);
    for (const c of contrib) expect(c.avatarLoadout).toBeTruthy();
  });
});

test.describe('Administración', () => {
  test('el administrador ve estadísticas, usuarios, actividades y reglas', async ({ page }, info) => {
    await uiLogin(page, 'demo.admin@gamijira.demo', DEMO_PASSWORD);
    await expect(page).toHaveURL(/admin\/stats/);
    await expect(page.getByTestId('admin-stats-kpis')).toBeVisible();
    await shot(page, info, 'admin-stats');
    await page.getByTestId('admin-tab-users').click();
    await expect(page.getByTestId('admin-user-row').first()).toBeVisible();
    await page.getByTestId('admin-tab-activities').click();
    await expect(page.getByTestId('admin-activity-row').first()).toBeVisible();
    await page.getByTestId('admin-tab-rules').click();
    await expect(page.getByTestId('rules-save')).toBeVisible();
    await shot(page, info, 'admin-reglas');
  });

  test('un usuario normal recibe 403 en la API de administración', async ({ request }) => {
    const { session } = await apiUser(request, 'noadm');
    for (const p of ['stats', 'users', 'activities', 'gamification']) {
      const res = await request.get(`${API}/admin/${p}`, { headers: session.headers });
      expect(res.status(), p).toBe(403);
    }
  });
});
