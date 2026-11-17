import { expect, Page, test } from '@playwright/test';

const PASSWORD = 'E2e-Pass123!';

const isStatusPatch = (r: { url(): string; request(): { method(): string } }) =>
  /\/activities\/[^/]+\/status$/.test(r.url()) && r.request().method() === 'PATCH';

function column(page: Page, status: string) {
  return page.getByTestId(`kanban-col-${status}`);
}

/** Arrastra la tarjeta a una columna y espera la respuesta del API. */
async function dragTo(page: Page, title: string, status: string) {
  const card = page.getByTestId('kanban-card').filter({ hasText: title });
  const [response] = await Promise.all([
    page.waitForResponse(isStatusPatch),
    card.dragTo(column(page, status)),
  ]);
  expect(response.status()).toBe(200);
}

test('tablero kanban: mover tareas entre estados, completar con XP y bloqueo de completadas', async ({
  page,
}) => {
  const stamp = Date.now();
  const username = `e2e_${stamp}_kanban`;
  const email = `${username}@test.local`;
  const title = `Kanban ${stamp}`;
  const projectName = `E2E Kanban ${stamp}`;

  await test.step('registro, login y proyecto con una actividad para hoy', async () => {
    await page.goto('/auth/register');
    await page.locator('#firstName').fill('E2Ekanban');
    await page.locator('#paternalSurname').fill('Prueba');
    await page.locator('#username').fill(username);
    await page.locator('#email').fill(email);
    await page.locator('#password').fill(PASSWORD);
    await page.locator('#confirmPassword').fill(PASSWORD);
    await page.locator('button[type="submit"]').click();
    await expect(page).toHaveURL(/auth\/login/);

    await page.locator('#email').fill(email);
    await page.locator('#password').fill(PASSWORD);
    await page.locator('button[type="submit"]').click();
    await expect(page).toHaveURL(/\/projects$/);

    await page.getByRole('button', { name: /Nuevo Proyecto|Crear mi primer proyecto/ }).first().click();
    const modal = page.locator('app-modal');
    await modal.locator('#projectName').fill(projectName);
    await modal.locator('#projectDescription').fill('Proyecto del tablero');
    await modal.getByRole('button', { name: 'Crear Proyecto', exact: true }).click();
    await page.locator('.project-card', { hasText: projectName }).click();
    await expect(page).toHaveURL(/\/projects\/[0-9a-f-]+\/activities$/);

    await page.getByRole('button', { name: /Nueva Actividad|Crear Primera Actividad/ }).first().click();
    await page.locator('#title').fill(title);
    await page.getByRole('button', { name: 'Crear Actividad', exact: true }).click();
    await expect(page.locator('#title')).toBeHidden();
  });

  await test.step('la tarjeta nace en Pendiente', async () => {
    await page.getByTestId('tab-board').click();
    await expect(page.getByTestId('kanban-board')).toBeVisible();
    await expect(column(page, 'PENDING').getByText(title)).toBeVisible();
  });

  await test.step('arrastrar a En progreso y que persista tras recargar', async () => {
    await dragTo(page, title, 'IN_PROGRESS');
    await expect(column(page, 'IN_PROGRESS').getByText(title)).toBeVisible();

    await page.reload();
    await page.getByTestId('tab-board').click();
    await expect(column(page, 'IN_PROGRESS').getByText(title)).toBeVisible();
    await expect(column(page, 'PENDING').getByText(title)).toHaveCount(0);
  });

  await test.step('mover a En revisión con el selector accesible', async () => {
    const card = page.getByTestId('kanban-card').filter({ hasText: title });
    const [response] = await Promise.all([
      page.waitForResponse(isStatusPatch),
      card.getByTestId('kanban-move-select').selectOption('IN_REVIEW'),
    ]);
    expect(response.status()).toBe(200);
    await expect(column(page, 'IN_REVIEW').getByText(title)).toBeVisible();
  });

  await test.step('una tarea en revisión cuenta como trabajo en curso en el reporte', async () => {
    const projectId = /\/projects\/([0-9a-f-]+)\//.exec(page.url())![1];
    const token = await page.evaluate(() => localStorage.getItem('gamijira_auth_token') ?? '');
    const summary = await page.request
      .get(`/api/v1/projects/${projectId}/reports/summary`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then(
        (r) =>
          r.json() as Promise<{
            completedTasks: number;
            pendingTasks: number;
            inProgressTasks: number;
            completionPercentage: number;
          }>
      );

    // Sin esto la tarea desaparecía de los totales y el reporte mostraba 0 / 0.
    expect(summary.inProgressTasks).toBe(1);
    expect(summary.pendingTasks).toBe(0);
    expect(summary.completedTasks).toBe(0);
    expect(summary.completionPercentage).toBe(0);
  });

  await test.step('soltar en Completada otorga XP y bloquea la tarjeta', async () => {
    const card = page.getByTestId('kanban-card').filter({ hasText: title });
    const [response] = await Promise.all([
      page.waitForResponse(
        (r) => /\/activities\/[^/]+\/complete$/.test(r.url()) && r.request().method() === 'POST'
      ),
      card.dragTo(column(page, 'COMPLETED')),
    ]);
    expect(response.status()).toBe(200);
    expect(((await response.json()) as { xpEarned: number }).xpEarned).toBeGreaterThan(0);

    const done = column(page, 'COMPLETED').getByTestId('kanban-card').filter({ hasText: title });
    await expect(done).toBeVisible();
    await expect(done).toHaveAttribute('draggable', 'false');
    await expect(done.getByTestId('kanban-move-select')).toHaveCount(0);
  });

  await test.step('el API rechaza sacar una tarea de Completada (409)', async () => {
    const projectId = /\/projects\/([0-9a-f-]+)\//.exec(page.url())![1];
    const token = await page.evaluate(() => {
      for (const store of [localStorage, sessionStorage]) {
        for (let i = 0; i < store.length; i++) {
          const value = store.getItem(store.key(i)!) ?? '';
          const m = /eyJ[\w-]+\.[\w-]+\.[\w-]+/.exec(value);
          if (m) return m[0];
        }
      }
      return '';
    });
    const today = await page
      .request.get(`/api/v1/projects/${projectId}/activities/today`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((r) => r.json() as Promise<{ activityId: string }[]>);
    const res = await page.request.patch(
      `/api/v1/projects/${projectId}/activities/${today[0].activityId}/status`,
      { headers: { Authorization: `Bearer ${token}` }, data: { status: 'PENDING' } }
    );
    expect(res.status()).toBe(409);
  });
});
