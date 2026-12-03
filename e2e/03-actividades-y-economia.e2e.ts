import { expect, test } from '@playwright/test';
import {
  apiAddMember, apiComplete, apiCreateDaily, apiCreateOnce, apiCreateProject, apiLogin, apiUser,
  coins, db, dbState, openProject, shot, uiComplete, uiLoginOk, utcDay,
} from './support/helpers';

const API = '/api/v1';

test.describe('Actividades y economía', () => {
  test('crear una actividad única desde el drawer y verla en Pendientes', async ({ page, request }, info) => {
    const { user, session } = await apiUser(request, 'act');
    await apiCreateProject(request, session, 'Proyecto Actividades');
    await uiLoginOk(page, user.email);
    await openProject(page, 'Proyecto Actividades');

    await page.getByRole('button', { name: /Nueva actividad|Crear actividad/i }).first().click();
    await page.locator('#title').fill('Escribir el informe');
    await page.locator('#description').fill('Capítulo 1');
    await page.getByRole('button', { name: 'Crear Actividad' }).click();
    await expect(page.locator('app-activity-card', { hasText: 'Escribir el informe' })).toBeVisible();
    await shot(page, info, 'actividad-creada');
  });

  test('el título es obligatorio y el XP no se puede inflar desde la API', async ({ request }) => {
    const { session } = await apiUser(request, 'val');
    const pid = await apiCreateProject(request, session, 'Validaciones');
    const empty = await request.post(`${API}/projects/${pid}/activities`, {
      headers: session.headers, data: { title: '', activityType: 'ONCE', dueDate: utcDay(1) },
    });
    expect(empty.status()).toBe(400);
    const weekly = await request.post(`${API}/projects/${pid}/activities`, {
      headers: session.headers, data: { title: 'Semanal', activityType: 'RECURRING', recurrencePattern: { freq: 'WEEKLY' } },
    });
    expect(weekly.status()).toBeGreaterThanOrEqual(400);
  });

  test('completar una recurrente da XP y monedas, y el libro cuadra con el saldo', async ({ page, request }, info) => {
    const { user, session } = await apiUser(request, 'eco');
    const pid = await apiCreateProject(request, session, 'Economía Viva');
    await apiCreateDaily(request, session, pid, 'Tarea diaria');
    await uiLoginOk(page, user.email);
    await openProject(page, 'Economía Viva');

    const before = await coins(page);
    const { status, body } = await uiComplete(page, 'Tarea diaria');
    expect(status).toBeLessThan(300);
    expect(Number(body.coinsEarned)).toBeGreaterThan(0);
    await expect.poll(() => coins(page)).toBe(before + Number(body.coinsEarned));
    const st = dbState(user.email);
    expect(st.ledgerSum).toBe(st.coinBalance);
    await shot(page, info, 'completada');
  });

  test('anti-farming: una única recién creada no paga; tras envejecer, otra sí', async ({ request }) => {
    const { user, session } = await apiUser(request, 'farm');
    const pid = await apiCreateProject(request, session, 'Farming');
    const id = await apiCreateOnce(request, session, pid, 'Única inmediata', utcDay(1));
    const res = await apiComplete(request, session, pid, id);
    expect(res.status()).toBeLessThan(300);
    const body = (await res.json()) as { coinsEarned: number; rewardWithheld?: boolean };
    expect(body.coinsEarned).toBe(0);
    expect(dbState(user.email).coinBalance).toBe(0);

    const id2 = await apiCreateOnce(request, session, pid, 'Única envejecida', utcDay(1));
    db('age', user.email);
    const res2 = await apiComplete(request, session, pid, id2);
    const body2 = (await res2.json()) as { coinsEarned: number };
    expect(body2.coinsEarned).toBeGreaterThan(0);
    const st = dbState(user.email);
    expect(st.ledgerSum).toBe(st.coinBalance);
  });

  test('doble completado de la misma ocurrencia → 409', async ({ request }) => {
    const { session } = await apiUser(request, 'dbl');
    const pid = await apiCreateProject(request, session, 'Doble');
    const id = await apiCreateDaily(request, session, pid, 'Una vez');
    expect((await apiComplete(request, session, pid, id)).status()).toBeLessThan(300);
    expect((await apiComplete(request, session, pid, id)).status()).toBe(409);
  });

  test('tablero: mover una tarea entre columnas actualiza el estado', async ({ page, request }, info) => {
    const { user, session } = await apiUser(request, 'kan');
    const pid = await apiCreateProject(request, session, 'Kanban');
    await apiCreateDaily(request, session, pid, 'Mover yo');
    await uiLoginOk(page, user.email);
    await openProject(page, 'Kanban');
    await page.getByTestId('tab-board').click();
    await expect(page.getByTestId('kanban-board')).toBeVisible();
    await page.getByTestId('kanban-move-select').first().selectOption('IN_PROGRESS');
    await expect(page.getByTestId('kanban-col-IN_PROGRESS').getByTestId('kanban-card')).toHaveCount(1);
    await shot(page, info, 'tablero');
  });

  test('misiones: primera tarea paga 15 y no se cobra dos veces', async ({ request }) => {
    const { user, session } = await apiUser(request, 'quest');
    const pid = await apiCreateProject(request, session, 'Misiones');
    const id = await apiCreateDaily(request, session, pid, 'Para misión');
    await apiComplete(request, session, pid, id);
    const before = dbState(user.email).coinBalance;
    const first = await request.post(`${API}/quests/FIRST_TASK/claim`, { headers: session.headers });
    expect(first.status()).toBeLessThan(300);
    expect(dbState(user.email).coinBalance).toBe(before + 15);
    const again = await request.post(`${API}/quests/FIRST_TASK/claim`, { headers: session.headers });
    expect(again.status()).toBe(409);
    const st = dbState(user.email);
    expect(st.ledgerSum).toBe(st.coinBalance);
  });

  test('pacto de enfoque: sellar descuenta, saldo insuficiente se rechaza', async ({ request }) => {
    const { user, session } = await apiUser(request, 'pact');
    const poor = await request.post(`${API}/me/contract`, { headers: session.headers, data: { stakeCoins: 40 } });
    expect(poor.status()).toBeGreaterThanOrEqual(400);
    db('fund', user.email, 100);
    const ok = await request.post(`${API}/me/contract`, { headers: session.headers, data: { stakeCoins: 40 } });
    expect(ok.status(), await ok.text()).toBeLessThan(300);
    const st = dbState(user.email);
    expect(st.coinBalance).toBe(60);
    expect(st.ledgerSum).toBe(st.coinBalance);
    const dup = await request.post(`${API}/me/contract`, { headers: session.headers, data: { stakeCoins: 40 } });
    expect(dup.status()).toBeGreaterThanOrEqual(400);
  });

  test('Boss: un VIEWER no puede cobrar el cofre', async ({ request }) => {
    const owner = await apiUser(request, 'bossown');
    const viewer = await apiUser(request, 'bossview');
    const pid = await apiCreateProject(request, owner.session, 'Jefe');
    await apiAddMember(request, owner.session, pid, viewer.session.userId, 'VIEWER');
    const vs = await apiLogin(request, viewer.user.email);
    const res = await request.post(`${API}/projects/${pid}/boss/claim`, { headers: vs.headers });
    expect(res.status()).toBe(403);
    const early = await request.post(`${API}/projects/${pid}/boss/claim`, { headers: owner.session.headers });
    expect(early.status()).toBe(409);
  });
});
