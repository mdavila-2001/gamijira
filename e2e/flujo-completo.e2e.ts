import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { Browser, expect, Page, test } from '@playwright/test';

const WEB = `http://localhost:${process.env['E2E_WEB_PORT'] ?? '4201'}`;
const BACKEND_DIR = path.resolve(__dirname, '..', '..', 'gamijira_backend');
const SHOTS = path.resolve(__dirname, process.env['E2E_THEME'] === 'light' ? 'screenshots-light' : 'screenshots');
const PASSWORD = 'E2e-Pass123!';

const DAY_FULL = ['', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
const DAY_SHORT = ['', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

interface TestUser {
  username: string;
  email: string;
  firstName: string;
}

function newUser(stamp: number, suffix: string): TestUser {
  const username = `e2e_${stamp}_${suffix}`;
  return { username, email: `${username}@test.local`, firstName: `E2E${suffix}` };
}

let shotCounter = 0;
async function shot(
  page: Page,
  name: string,
  options: { fullPage?: boolean } = {}
): Promise<void> {
  fs.mkdirSync(SHOTS, { recursive: true });
  shotCounter += 1;
  const file = `${String(shotCounter).padStart(2, '0')}-${name}.png`;
  await page.screenshot({ path: path.join(SHOTS, file), fullPage: options.fullPage ?? true });
}

async function register(page: Page, user: TestUser): Promise<void> {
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

async function login(page: Page, email: string, expectedUrl = /\/projects$/): Promise<void> {
  await page.goto('/auth/login');
  await page.locator('#email').fill(email);
  await page.locator('#password').fill(PASSWORD);
  await page.locator('button[type="submit"]').click();
  await expect(page).toHaveURL(expectedUrl);
}

async function newSession(browser: Browser): Promise<Page> {
  const context = await browser.newContext({ baseURL: WEB, viewport: { width: 1360, height: 900 } });
  if (process.env['E2E_THEME'] === 'light') {
    // Permite revisar el tema claro: E2E_THEME=light yarn e2e
    await context.addInitScript(() => {
      localStorage.setItem('gamijira_ui_prefs', JSON.stringify({ theme: 'light' }));
    });
  }
  return context.newPage();
}

async function createProject(page: Page, name: string, description: string): Promise<void> {
  await page.getByRole('button', { name: /Nuevo Proyecto|Crear mi primer proyecto/ }).first().click();
  const modal = page.locator('app-modal');
  await modal.locator('#projectName').fill(name);
  await modal.locator('#projectDescription').fill(description);
  await modal.getByRole('button', { name: 'Crear Proyecto', exact: true }).click();
  await expect(page.locator('.project-card', { hasText: name })).toBeVisible();
}

async function openDrawer(page: Page): Promise<void> {
  await page.getByRole('button', { name: /Nueva Actividad|Crear Primera Actividad/ }).first().click();
  await expect(page.locator('#title')).toBeVisible();
}

async function submitDrawer(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Crear Actividad', exact: true }).click();
  await expect(page.locator('#title')).toBeHidden();
}

async function completeAndReadXp(page: Page, title: string): Promise<number> {
  const card = page.locator('app-activity-card', { hasText: title });
  const [response] = await Promise.all([
    page.waitForResponse(
      (r) => /\/activities\/[^/]+\/complete$/.test(r.url()) && r.request().method() === 'POST'
    ),
    card.getByRole('button', { name: 'Completar', exact: true }).click(),
  ]);
  expect(response.status()).toBe(200);
  await expect(card.getByText('Completada')).toBeVisible();
  return ((await response.json()) as { xpEarned: number }).xpEarned;
}

test('flujo completo: registro, proyecto, miembros, actividades, XP solo admin, reportes', async ({
  browser,
}) => {
  const stamp = Date.now();
  const owner = newUser(stamp, 'a');
  const member = newUser(stamp, 'b');
  const admin = newUser(stamp, 'admin');
  const projectName = `E2E Proyecto ${stamp}`;
  const projectRenamed = `E2E Renombrado ${stamp}`;
  const weeklyTitle = `Semanal ${stamp}`;
  const onceTitle = `Unica ${stamp}`;
  const dailyTitle = `Diaria de B ${stamp}`;
  const adminTitle = `Con XP admin ${stamp}`;

  const now = new Date();
  const todayIsoDay = now.getUTCDay() === 0 ? 7 : now.getUTCDay();
  const weeklyDay = (todayIsoDay % 7) + 1; // un día distinto de hoy (UTC)

  const ownerPage = await newSession(browser);
  let projectId = '';
  const xp = { owner: 0, member: 0, admin: 0 };

  await test.step('el guard redirige al login cuando no hay sesión', async () => {
    const anon = await newSession(browser);
    await anon.goto('/projects');
    await expect(anon).toHaveURL(/auth\/login/);
    await shot(anon, 'login');
    await anon.context().close();
  });

  await test.step('registro e inicio de sesión con correo de tres usuarios', async () => {
    await register(ownerPage, owner);
    await login(ownerPage, owner.email);
    // La barra superior muestra el perfil devuelto por el login (nombre, nivel y XP).
    await expect(ownerPage.getByText(`${owner.firstName} Prueba`)).toBeVisible();
    await expect(ownerPage.getByText('Nivel 1 · 0 XP')).toBeVisible();

    for (const user of [member, admin]) {
      const page = await newSession(browser);
      await register(page, user);
      await page.context().close();
    }
    // El tercero se promueve a administrador del sistema (equivale a admin@…).
    execFileSync('node', ['scripts/promote-admin.mjs', admin.email], {
      cwd: BACKEND_DIR,
      env: { ...process.env, NODE_NO_WARNINGS: '1' },
    });
  });

  await test.step('crear, editar y abrir el proyecto', async () => {
    await createProject(ownerPage, projectName, 'Proyecto de prueba end to end');
    await shot(ownerPage, 'proyectos');

    const card = ownerPage.locator('.project-card', { hasText: projectName });
    await card.getByTestId('edit-project').click();
    const modal = ownerPage.locator('app-modal');
    await expect(modal.getByText('Editar Proyecto')).toBeVisible();
    await modal.locator('#projectName').fill(projectRenamed);
    await modal.getByRole('button', { name: 'Guardar Cambios', exact: true }).click();
    await expect(ownerPage.locator('.project-card', { hasText: projectRenamed })).toBeVisible();
    await expect(ownerPage.locator('.project-card', { hasText: projectName })).toHaveCount(0);

    await ownerPage.locator('.project-card', { hasText: projectRenamed }).click();
    await expect(ownerPage).toHaveURL(/\/projects\/[0-9a-f-]+\/activities$/);
    projectId = /\/projects\/([0-9a-f-]+)\//.exec(ownerPage.url())![1];
  });

  await test.step('vincular miembros con el buscador (mínimo 2 caracteres)', async () => {
    await ownerPage.getByRole('button', { name: 'Miembros', exact: true }).click();
    const modal = ownerPage.locator('app-modal');
    await expect(modal.getByTestId('search-hint')).toBeVisible();

    for (const user of [member, admin]) {
      await modal.locator('#userSearch').fill('x');
      await expect(modal.getByTestId('search-hint')).toBeVisible();
      await modal.locator('#userSearch').fill(user.email);
      const row = modal.locator('.search-results .user-row', { hasText: user.email });
      await expect(row).toBeVisible();
      await row.getByRole('button', { name: 'Vincular' }).click();
      await expect(row.getByText('Ya vinculado')).toBeVisible();
    }
    await shot(ownerPage, 'miembros');
    await modal.getByRole('button', { name: 'Cerrar', exact: true }).click();
  });

  await test.step('como usuario normal el campo XP no existe; crear actividades', async () => {
    await openDrawer(ownerPage);
    await expect(ownerPage.locator('#xpReward')).toHaveCount(0);

    // 1) única para hoy (UTC), sin asignar
    await ownerPage.locator('#title').fill(onceTitle);
    await shot(ownerPage, 'drawer-sin-xp');
    await submitDrawer(ownerPage);

    // 2) hábito diario asignado a B
    await openDrawer(ownerPage);
    await ownerPage.locator('#title').fill(dailyTitle);
    await ownerPage.getByText('Hábito Recurrente').click();
    await ownerPage.locator('#recurrenceFreq').selectOption('DAILY');
    const option = ownerPage.locator('#assignedTo option', { hasText: member.username });
    await ownerPage.locator('#assignedTo').selectOption({ value: (await option.getAttribute('value'))! });
    await submitDrawer(ownerPage);

    // 3) hábito semanal en un día distinto de hoy
    await openDrawer(ownerPage);
    await ownerPage.locator('#title').fill(weeklyTitle);
    await ownerPage.getByText('Hábito Recurrente').click();
    await ownerPage.locator('#recurrenceFreq').selectOption('WEEKLY');
    if (weeklyDay !== 1) {
      await ownerPage.locator(`.weekday-chip[title="${DAY_FULL[weeklyDay]}"]`).click();
      await ownerPage.locator(`.weekday-chip[title="${DAY_FULL[1]}"]`).click();
    }
    await submitDrawer(ownerPage);
  });

  await test.step('la pestaña Programación lista todas las actividades con su programación', async () => {
    await ownerPage.getByTestId('tab-schedule').click();
    const rows = ownerPage.getByTestId('schedule-row');
    await expect(rows).toHaveCount(3);
    await expect(rows.filter({ hasText: onceTitle })).toContainText('Única:');
    await expect(rows.filter({ hasText: dailyTitle })).toContainText('Todos los días');
    await expect(rows.filter({ hasText: dailyTitle })).toContainText(`@${member.username}`);
    await expect(rows.filter({ hasText: weeklyTitle })).toContainText(DAY_SHORT[weeklyDay]);
    await shot(ownerPage, 'programacion');
    await ownerPage.reload();
  });

  await test.step('el dueño completa la actividad única', async () => {
    await expect(ownerPage.locator('app-activity-card', { hasText: onceTitle })).toBeVisible();
    xp.owner = await completeAndReadXp(ownerPage, onceTitle);
    expect(xp.owner).toBeGreaterThan(0);
    await expect(ownerPage.locator('.user-stats')).toContainText(`${xp.owner} XP`);
    await shot(ownerPage, 'actividad-completada');
  });

  await test.step('el miembro ve y completa su actividad en "Mis Tareas del Día"', async () => {
    const memberPage = await newSession(browser);
    await login(memberPage, member.email);
    await memberPage.goto('/my-activities');
    await expect(memberPage.locator('app-activity-card', { hasText: dailyTitle })).toBeVisible();
    await expect(memberPage.locator('app-activity-card', { hasText: weeklyTitle })).toHaveCount(0);
    await shot(memberPage, 'mis-tareas');
    xp.member = await completeAndReadXp(memberPage, dailyTitle);
    await memberPage.context().close();
  });

  await test.step('crear actividad adicional cuyo XP ajustará el administrador desde /admin', async () => {
    await ownerPage.goto(`/projects/${projectId}/activities`);
    await openDrawer(ownerPage);
    await expect(ownerPage.locator('#xpReward')).toHaveCount(0);
    await ownerPage.locator('#title').fill(adminTitle);
    await shot(ownerPage, 'drawer-admin-xp');
    await submitDrawer(ownerPage);
  });

  await test.step('administración: solo admins entran; el backend rechaza a un usuario normal', async () => {
    // La barra del dueño (usuario normal) no tiene el enlace y la ruta lo devuelve a /projects.
    await expect(ownerPage.getByTestId('nav-admin')).toHaveCount(0);
    await ownerPage.goto('/admin');
    await expect(ownerPage).toHaveURL(/\/projects$/);

    // Aunque llame a la API a mano, el backend responde 403 (el rol se lee de la base).
    const status = await ownerPage.evaluate(async () => {
      const token = localStorage.getItem('gamijira_auth_token');
      const response = await fetch('/api/v1/admin/users', {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.status;
    });
    expect(status).toBe(403);
  });

  await test.step('administración: estadísticas, ajustar XP, cambiar rol y editar XP de actividades', async () => {
    const adminPage = await newSession(browser);
    await login(adminPage, admin.email, /\/admin/);
    await expect(adminPage.getByTestId('nav-admin')).toBeVisible();

    // El guard nonAdminGuard redirige al SUPER_ADMIN de vuelta a /admin si intenta abrir proyectos.
    await adminPage.goto(`/projects/${projectId}/activities`);
    await expect(adminPage).toHaveURL(/\/admin/);

    // --- Estadísticas (pestaña inicial) ---
    await expect(adminPage.getByTestId('admin-stats-kpis')).toBeVisible();
    await expect(adminPage.getByTestId('admin-stats-top-users')).toBeVisible();
    await expect(adminPage.getByTestId('admin-stats-top-projects')).toBeVisible();

    // --- Usuarios ---
    await adminPage.getByTestId('admin-tab-users').click();
    await adminPage.getByTestId('admin-user-search').fill(member.username);
    const memberRow = adminPage.getByTestId('admin-user-row').filter({ hasText: member.username });
    await expect(memberRow).toHaveCount(1);
    await expect(memberRow.getByTestId('admin-user-stats')).toContainText(`${xp.member} XP`);

    await memberRow.getByTestId('adjust-xp-open').click();
    await adminPage.getByTestId('adjust-delta').fill('100');
    await adminPage.getByTestId('adjust-reason').fill('Bono e2e');
    await adminPage.getByTestId('adjust-apply').click();
    await expect(adminPage.getByTestId('admin-message')).toHaveText('XP del usuario actualizado.');
    await expect(memberRow.getByTestId('admin-user-stats')).toContainText(`${xp.member + 100} XP`);

    // Promover y volver a degradar al miembro (pide confirmación).
    adminPage.once('dialog', (dialog) => void dialog.accept());
    await memberRow.getByTestId('toggle-role').click();
    await expect(memberRow.getByText('Admin', { exact: true })).toBeVisible();
    adminPage.once('dialog', (dialog) => void dialog.accept());
    await memberRow.getByTestId('toggle-role').click();
    await expect(memberRow.getByText('Usuario', { exact: true })).toBeVisible();

    // El admin no puede cambiarse su propio rol desde la interfaz.
    await adminPage.getByTestId('admin-user-search').fill(admin.username);
    const selfRow = adminPage.getByTestId('admin-user-row').filter({ hasText: admin.username });
    await expect(selfRow).toHaveCount(1);
    await expect(selfRow.getByTestId('toggle-role')).toHaveCount(0);
    await shot(adminPage, 'admin-usuarios');

    // --- Actividades ---
    await adminPage.getByTestId('admin-tab-activities').click();
    await adminPage.getByTestId('admin-activity-search').fill(adminTitle);
    const activityRow = adminPage.getByTestId('admin-activity-row').filter({ hasText: adminTitle });
    await expect(activityRow).toHaveCount(1);
    await expect(activityRow.getByTestId('activity-xp-input')).toHaveValue('50');
    await activityRow.getByTestId('activity-xp-input').fill('200');
    await activityRow.getByTestId('activity-xp-save').click();
    await expect(adminPage.getByTestId('admin-message')).toHaveText('XP de la actividad actualizado.');

    // Persistió en la base: tras recargar sigue en 200.
    await adminPage.reload();
    await adminPage.getByTestId('admin-tab-activities').click();
    await adminPage.getByTestId('admin-activity-search').fill(adminTitle);
    await expect(
      adminPage
        .getByTestId('admin-activity-row')
        .filter({ hasText: adminTitle })
        .getByTestId('activity-xp-input')
    ).toHaveValue('200');
    await shot(adminPage, 'admin-actividades');

    // --- Reglas (globales): se comprueba la vista previa y se guardan los MISMOS valores,
    // para no alterar la configuración real de la base. ---
    await adminPage.getByTestId('admin-tab-rules').click();
    const bonus = adminPage.locator('#streakBonusPerDay');
    const maxDays = adminPage.locator('#maxStreakDays');
    await expect(bonus).toBeVisible(); // el formulario solo aparece cuando cargaron las reglas reales
    const originalBonus = await bonus.inputValue();
    const capped = Math.min(5, Number(await maxDays.inputValue()));
    const multiplier = (value: string): number => Number((1 + capped * Number(value)).toFixed(2));

    // Cambiar el bono actualiza la vista previa al instante (sin guardar).
    const previewBonus = originalBonus === '0.2' ? '0.1' : '0.2';
    await bonus.fill(previewBonus);
    await expect(adminPage.getByTestId('rules-preview')).toContainText(
      `Racha de 5 días: XP × ${multiplier(previewBonus)}`
    );

    // Volver al valor original y guardar: el backend responde y la UI lo confirma.
    await bonus.fill(originalBonus);
    await expect(adminPage.getByTestId('rules-preview')).toContainText(
      `Racha de 5 días: XP × ${multiplier(originalBonus)}`
    );
    await adminPage.getByTestId('rules-save').click();
    await expect(adminPage.getByTestId('admin-message')).toHaveText(
      'Reglas de gamificación guardadas.'
    );
    await shot(adminPage, 'admin-reglas');

    // Tras recargar, el formulario muestra el valor guardado.
    await adminPage.reload();
    await adminPage.getByTestId('admin-tab-rules').click();
    await expect(adminPage.locator('#streakBonusPerDay')).toHaveValue(originalBonus);
    await adminPage.context().close();
  });

  await test.step('completar la actividad cuyo XP fue ajustado a 200 por el administrador', async () => {
    await ownerPage.goto(`/projects/${projectId}/activities`);
    xp.admin = await completeAndReadXp(ownerPage, adminTitle);
    expect(xp.admin).toBeGreaterThanOrEqual(200);
  });

  await test.step('reportes: gráficos visibles y XP total sin multiplicar por miembros', async () => {
    await ownerPage.goto(`/projects/${projectId}/activities`);
    const summaryResponse = ownerPage.waitForResponse((r) => r.url().includes('/reports/summary'));
    const membersResponse = ownerPage.waitForResponse((r) => r.url().includes('/reports/members'));
    const activitiesResponse = ownerPage.waitForResponse((r) =>
      r.url().includes('/reports/activities')
    );
    await ownerPage.getByRole('button', { name: 'Ver Reportes', exact: true }).click();
    await expect(ownerPage).toHaveURL(/\/reports$/);

    const summary = (await (await summaryResponse).json()) as {
      totalXpGenerated: number;
      activeMembersCount: number;
      completedTasks: number;
    };
    const members = (await (await membersResponse).json()) as {
      username: string;
      totalXpContributed: number;
      completedTasksCount: number;
    }[];

    const totalXp = xp.owner + xp.member + xp.admin;
    expect(summary.totalXpGenerated).toBe(totalXp);
    expect(summary.activeMembersCount).toBe(3);
    expect(summary.completedTasks).toBe(3);

    const byUser = new Map(members.map((m) => [m.username, m]));
    expect(byUser.get(owner.username)?.totalXpContributed).toBe(xp.owner + xp.admin);
    expect(byUser.get(member.username)?.totalXpContributed).toBe(xp.member);
    expect(byUser.get(admin.username)?.totalXpContributed).toBe(0);

    // Avance por actividad: una fila por actividad con lo programado y completado.
    const progress = (await (await activitiesResponse).json()) as {
      title: string;
      scheduledCount: number;
      completedCount: number;
      completionPercentage: number;
      totalXpEarned: number;
    }[];
    const byTitle = new Map(progress.map((p) => [p.title, p]));
    expect(progress).toHaveLength(4);
    expect(byTitle.get(onceTitle)).toMatchObject({
      completedCount: 1,
      completionPercentage: 100,
      totalXpEarned: xp.owner,
    });
    expect(byTitle.get(dailyTitle)).toMatchObject({ completedCount: 1, totalXpEarned: xp.member });
    expect(byTitle.get(adminTitle)).toMatchObject({ completedCount: 1, totalXpEarned: xp.admin });
    expect(byTitle.get(weeklyTitle)?.scheduledCount).toBe(0); // no toca hoy
    await expect(ownerPage.getByText('Avance por Actividad')).toBeVisible();

    await expect(ownerPage.getByText('% Cumplimiento Total')).toBeVisible();
    await expect(ownerPage.getByText(`${totalXp} XP`).first()).toBeVisible();
    await expect(ownerPage.locator('canvas')).toHaveCount(4);
    // Se agranda la ventana en vez de usar fullPage: la captura de página completa redimensiona
    // el viewport a media foto y los gráficos de barras (responsive) salen en blanco.
    await ownerPage.setViewportSize({ width: 1360, height: 1100 });
    await ownerPage.waitForTimeout(1500); // deja terminar la animación de Chart.js
    await shot(ownerPage, 'reportes', { fullPage: false });
  });

  await test.step('la tarjeta del proyecto muestra progreso distinto de 0 %', async () => {
    await ownerPage.goto('/projects');
    const card = ownerPage.locator('.project-card', { hasText: projectRenamed });
    await expect(card).toBeVisible();
    await expect(card.locator('.progress-val')).not.toHaveText('0%');
    await shot(ownerPage, 'proyectos-con-progreso');
  });

  await test.step('archivar un proyecto lo quita de la lista', async () => {
    const archiveName = `E2E Archivar ${stamp}`;
    await createProject(ownerPage, archiveName, 'Se archiva');
    ownerPage.once('dialog', (dialog) => void dialog.accept());
    await ownerPage
      .locator('.project-card', { hasText: archiveName })
      .getByTestId('archive-project')
      .click();
    await expect(ownerPage.locator('.project-card', { hasText: archiveName })).toHaveCount(0);
    await expect(ownerPage.locator('.project-card', { hasText: projectRenamed })).toBeVisible();
  });
});
