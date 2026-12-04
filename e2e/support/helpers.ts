import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { APIRequestContext, expect, Page, TestInfo } from '@playwright/test';

export const PASSWORD = 'E2e-Pass123!';
export const DEMO_PASSWORD = 'Demo1234!';
const BACKEND_DIR = path.resolve(__dirname, '..', '..', '..', 'gamijira_backend');
const SHOTS = path.resolve(__dirname, '..', 'screenshots');

export interface TestUser {
  username: string;
  email: string;
  firstName: string;
}

let counter = 0;
/** Un usuario único por prueba (correo e2e_*@test.local: el teardown lo borra). */
export function newUser(tag: string): TestUser {
  counter += 1;
  const stamp = `${Date.now().toString(36)}${counter}`;
  return { username: `e2e_${tag}_${stamp}`, email: `e2e_${tag}_${stamp}@test.local`, firstName: tag[0].toUpperCase() + tag.slice(1) };
}

/** Captura con nombre, agrupada por archivo de prueba, para revisar cada flujo sin abrir el navegador. */
export async function shot(page: Page, info: TestInfo, name: string): Promise<void> {
  const dir = path.join(SHOTS, path.basename(info.file, '.e2e.ts'));
  fs.mkdirSync(dir, { recursive: true });
  await page.screenshot({ path: path.join(dir, `${name}.png`) });
}

// ---------- Estado en la base (atajos que la interfaz no ofrece a propósito) ----------

export type DbState = { coinBalance: number; level: number; streak: number; xp: number; ledgerSum: number };

export function db(command: string, email: string, ...args: (string | number)[]): Record<string, unknown> {
  const out = execFileSync('node', ['scripts/e2e-db.mjs', command, email, ...args.map(String)], {
    cwd: BACKEND_DIR,
    encoding: 'utf-8',
    env: { ...process.env, NODE_NO_WARNINGS: '1' },
  });
  return JSON.parse(out.trim().split('\n').pop() ?? '{}') as Record<string, unknown>;
}
export const dbState = (email: string): DbState => db('state', email) as unknown as DbState;

// ---------- API (para preparar escenarios rápido; lo que se prueba va por la interfaz) ----------

export interface Session {
  token: string;
  userId: string;
  headers: Record<string, string>;
}

export async function apiRegister(request: APIRequestContext, user: TestUser): Promise<void> {
  const res = await request.post('/api/v1/auth/register', {
    data: { email: user.email, username: user.username, password: PASSWORD, firstName: user.firstName, paternalSurname: 'Prueba' },
  });
  expect(res.status(), await res.text()).toBe(201);
}

export async function apiLogin(request: APIRequestContext, email: string, password = PASSWORD): Promise<Session> {
  const res = await request.post('/api/v1/auth/login', { data: { email, password } });
  expect(res.status(), await res.text()).toBeLessThan(300);
  const body = (await res.json()) as { accessToken: string; user: { id: string } };
  return { token: body.accessToken, userId: body.user.id, headers: { Authorization: `Bearer ${body.accessToken}` } };
}

/** Registra y abre sesión por API. */
export async function apiUser(request: APIRequestContext, tag: string): Promise<{ user: TestUser; session: Session }> {
  const user = newUser(tag);
  await apiRegister(request, user);
  return { user, session: await apiLogin(request, user.email) };
}

export async function apiCreateProject(request: APIRequestContext, s: Session, name: string): Promise<string> {
  const res = await request.post('/api/v1/projects', { headers: s.headers, data: { name, description: 'E2E' } });
  expect(res.status(), await res.text()).toBe(201);
  return ((await res.json()) as { id: string }).id;
}

export async function apiAddMember(request: APIRequestContext, s: Session, projectId: string, userId: string, role: 'MEMBER' | 'VIEWER'): Promise<void> {
  const res = await request.post(`/api/v1/projects/${projectId}/members`, { headers: s.headers, data: { userId, role } });
  expect(res.status(), await res.text()).toBe(201);
}

export async function apiCreateDaily(request: APIRequestContext, s: Session, projectId: string, title: string, extra: Record<string, unknown> = {}): Promise<string> {
  const res = await request.post(`/api/v1/projects/${projectId}/activities`, {
    headers: s.headers,
    data: { title, activityType: 'RECURRING', recurrencePattern: { freq: 'DAILY' }, ...extra },
  });
  expect(res.status(), await res.text()).toBe(201);
  return ((await res.json()) as { id: string }).id;
}

export async function apiCreateOnce(request: APIRequestContext, s: Session, projectId: string, title: string, dueDate: string, extra: Record<string, unknown> = {}): Promise<string> {
  const res = await request.post(`/api/v1/projects/${projectId}/activities`, {
    headers: s.headers,
    data: { title, activityType: 'ONCE', dueDate, ...extra },
  });
  expect(res.status(), await res.text()).toBe(201);
  return ((await res.json()) as { id: string }).id;
}

export async function apiComplete(request: APIRequestContext, s: Session, projectId: string, activityId: string) {
  return request.post(`/api/v1/projects/${projectId}/activities/${activityId}/complete`, { headers: s.headers, data: {} });
}

export const utcDay = (offset = 0): string => {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + offset);
  return d.toISOString().split('T')[0];
};

// ---------- Interfaz ----------

export async function uiRegister(page: Page, user: TestUser): Promise<void> {
  await page.goto('/auth/register');
  await page.locator('#firstName').fill(user.firstName);
  await page.locator('#paternalSurname').fill('Prueba');
  await page.locator('#username').fill(user.username);
  await page.locator('#email').fill(user.email);
  await page.locator('#password').fill(PASSWORD);
  await page.locator('#confirmPassword').fill(PASSWORD);
  await page.locator('button[type="submit"]').click();
  await expect(page).toHaveURL(/auth\/login/);
}

export async function uiLogin(page: Page, email: string, password = PASSWORD): Promise<void> {
  await page.goto('/auth/login');
  await page.locator('#email').fill(email);
  await page.locator('#password').fill(password);
  await page.locator('button[type="submit"]').click();
}

/** Abre sesión por interfaz y espera la lista de proyectos. */
export async function uiLoginOk(page: Page, email: string, password = PASSWORD): Promise<void> {
  await uiLogin(page, email, password);
  await expect(page).toHaveURL(/\/projects$/);
}

export const coins = async (page: Page): Promise<number> => Number((await page.locator('.coin-amount').first().innerText()).trim());

export async function openProject(page: Page, name: string): Promise<void> {
  await page.goto('/projects');
  await page.locator('.project-card', { hasText: name }).click();
  await expect(page).toHaveURL(/\/projects\/[0-9a-f-]+\/activities$/);
}

/** Completa desde la interfaz una actividad de la pestaña "Todas" y devuelve la respuesta del servidor. */
export async function uiComplete(page: Page, title: string) {
  const card = page.locator('app-activity-card', { hasText: title });
  const [response] = await Promise.all([
    page.waitForResponse((r) => /\/activities\/[^/]+\/complete$/.test(r.url()) && r.request().method() === 'POST'),
    card.getByRole('button', { name: 'Completar', exact: true }).click(),
  ]);
  return { status: response.status(), body: (await response.json().catch(() => ({}))) as Record<string, number | boolean | string> };
}
