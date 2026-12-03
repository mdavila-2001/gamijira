import { expect, test } from '@playwright/test';
import {
  apiAddMember,
  apiComplete,
  apiCreateDaily,
  apiCreateProject,
  apiLogin,
  apiUser,
  newUser,
  openProject,
  shot,
  uiLoginOk,
} from './support/helpers';

test.describe('Proyectos', () => {
  test('crear: el nombre es obligatorio y solo admite caracteres válidos; con uno bueno aparece en la lista', async ({ page, request }, info) => {
    const { user } = await apiUser(request, 'crea');
    await uiLoginOk(page, user.email);
    await page.getByRole('button', { name: /Nuevo Proyecto|Crear mi primer proyecto/ }).first().click();
    const modal = page.locator('app-modal');

    // Ejemplo 1: nombre vacío → mensaje y botón deshabilitado
    await modal.locator('#projectName').focus();
    await modal.locator('#projectName').blur();
    await expect(modal.getByText('El nombre del proyecto es obligatorio.')).toBeVisible();
    await expect(modal.getByRole('button', { name: 'Crear Proyecto', exact: true })).toBeDisabled();

    // Ejemplo 2: símbolos no permitidos
    await modal.locator('#projectName').fill('Proyecto <script>');
    await expect(modal.getByText(/Solo se permiten caracteres/)).toBeVisible();

    // Ejemplo 3: nombre válido
    await modal.locator('#projectName').fill('Feria de Ciencias');
    await modal.locator('#projectDescription').fill('Demostración del equipo');
    await shot(page, info, 'crear-proyecto');
    await modal.getByRole('button', { name: 'Crear Proyecto', exact: true }).click();
    await expect(page.locator('.project-card', { hasText: 'Feria de Ciencias' })).toBeVisible();
  });

  test('lista: filtrar por nombre, estado vacío del filtro y cambio de vista que se recuerda al recargar', async ({ page, request }, info) => {
    const { user, session } = await apiUser(request, 'lista');
    for (const name of ['Alfa Robot', 'Beta Huerto', 'Gamma Radio']) await apiCreateProject(request, session, name);
    await uiLoginOk(page, user.email);
    await expect(page.locator('.project-card')).toHaveCount(3);

    // filtrar: "huerto" deja uno
    await page.getByLabel('Filtrar proyectos por nombre').fill('huerto');
    await expect(page.locator('.project-card')).toHaveCount(1);
    await expect(page.locator('.project-card')).toContainText('Beta Huerto');

    // sin coincidencias
    await page.getByLabel('Filtrar proyectos por nombre').fill('zzz-no-existe');
    await expect(page.getByText('Sin coincidencias')).toBeVisible();
    await page.getByLabel('Filtrar proyectos por nombre').fill('');

    // vista de rejilla y persistencia
    await page.getByLabel('Vista de rejilla').click();
    await expect(page.getByLabel('Vista de rejilla')).toHaveClass(/active/);
    await shot(page, info, 'vista-rejilla');
    await page.reload();
    await expect(page.getByLabel('Vista de rejilla')).toHaveClass(/active/);
    await page.getByLabel('Vista de lista').click();
    await expect(page.getByLabel('Vista de lista')).toHaveClass(/active/);
  });

  test('editar y archivar: solo el dueño ve las acciones; archivar pide confirmación y lo saca de la lista', async ({ page, request }, info) => {
    const { user, session } = await apiUser(request, 'dueno');
    await apiCreateProject(request, session, 'Proyecto Original');
    await uiLoginOk(page, user.email);

    const card = page.locator('.project-card', { hasText: 'Proyecto Original' });
    await card.getByTestId('edit-project').click();
    const modal = page.locator('app-modal');
    await expect(modal.getByText('Editar Proyecto')).toBeVisible();
    await modal.locator('#projectName').fill('Proyecto Renombrado');
    await modal.getByRole('button', { name: 'Guardar Cambios' }).click();
    await expect(page.locator('.project-card', { hasText: 'Proyecto Renombrado' })).toBeVisible();
    await expect(page.locator('.project-card', { hasText: 'Proyecto Original' })).toHaveCount(0);
    await shot(page, info, 'proyecto-renombrado');

    // cancelar la confirmación NO archiva; aceptarla sí
    page.once('dialog', (d) => void d.dismiss());
    await page.locator('.project-card', { hasText: 'Proyecto Renombrado' }).getByTestId('archive-project').click();
    await expect(page.locator('.project-card', { hasText: 'Proyecto Renombrado' })).toBeVisible();
    page.once('dialog', (d) => void d.accept());
    await page.locator('.project-card', { hasText: 'Proyecto Renombrado' }).getByTestId('archive-project').click();
    await expect(page.locator('.project-card', { hasText: 'Proyecto Renombrado' })).toHaveCount(0);
    await expect(page.getByText('No tienes proyectos aún')).toBeVisible();
  });
});

test.describe('Miembros y permisos por rol', () => {
  /** Escenario: Ana es dueña, Beto es MEMBER, Carla es VIEWER, Diego no pertenece. Hay una tarea diaria para todos. */
  async function scenario(request: import('@playwright/test').APIRequestContext) {
    const ana = await apiUser(request, 'ana');
    const beto = await apiUser(request, 'beto');
    const carla = await apiUser(request, 'carla');
    const diego = await apiUser(request, 'diego');
    const projectId = await apiCreateProject(request, ana.session, 'Equipo Mixto');
    await apiAddMember(request, ana.session, projectId, beto.session.userId, 'MEMBER');
    await apiAddMember(request, ana.session, projectId, carla.session.userId, 'VIEWER');
    const taskId = await apiCreateDaily(request, ana.session, projectId, 'Tarea compartida');
    return { ana, beto, carla, diego, projectId, taskId };
  }

  test('MEMBER: ve el proyecto y puede crear/completar, pero no edita el proyecto ni gestiona miembros', async ({ page, request }, info) => {
    const s = await scenario(request);
    await uiLoginOk(page, s.beto.user.email);
    const card = page.locator('.project-card', { hasText: 'Equipo Mixto' });
    await expect(card).toBeVisible();
    await expect(card.getByTestId('edit-project')).toHaveCount(0);
    await expect(card.getByTestId('archive-project')).toHaveCount(0);

    await openProject(page, 'Equipo Mixto');
    await expect(page.getByRole('button', { name: /Nueva Actividad/ })).toBeVisible();
    await page.getByRole('button', { name: 'Miembros', exact: true }).click();
    const modal = page.locator('app-modal');
    await expect(modal.locator('.invite-section')).toHaveCount(0);
    await expect(modal.getByRole('button', { name: 'Quitar' })).toHaveCount(0);
    await expect(modal).toContainText('Equipo Actual (3)');
    await shot(page, info, 'miembro-sin-gestion');
  });

  test('VIEWER: puede mirar, pero no crear ni completar; el servidor también lo rechaza (403)', async ({ page, request }, info) => {
    const s = await scenario(request);
    await uiLoginOk(page, s.carla.user.email);
    await openProject(page, 'Equipo Mixto');
    await expect(page.getByRole('button', { name: /Nueva Actividad/ })).toHaveCount(0);
    const card = page.locator('app-activity-card', { hasText: 'Tarea compartida' });
    await expect(card).toBeVisible();
    await expect(card.getByRole('button', { name: 'Completar', exact: true })).toBeDisabled();
    await shot(page, info, 'visor-solo-lectura');

    // Ejemplo por API: el visor intenta igualmente
    const complete = await apiComplete(request, s.carla.session, s.projectId, s.taskId);
    expect(complete.status()).toBe(403);
    const create = await request.post(`/api/v1/projects/${s.projectId}/activities`, {
      headers: s.carla.session.headers,
      data: { title: 'Colada', activityType: 'RECURRING', recurrencePattern: { freq: 'DAILY' } },
    });
    expect(create.status()).toBe(403);
  });

  test('quien no es miembro no ve el proyecto ni puede leerlo por API; solo el dueño agrega o quita miembros', async ({ page, request }) => {
    const s = await scenario(request);
    await uiLoginOk(page, s.diego.user.email);
    await expect(page.locator('.project-card', { hasText: 'Equipo Mixto' })).toHaveCount(0);

    const diegoSession = await apiLogin(request, s.diego.user.email);
    expect((await request.get(`/api/v1/projects/${s.projectId}`, { headers: diegoSession.headers })).status()).toBeGreaterThanOrEqual(403);
    expect((await request.get(`/api/v1/projects/${s.projectId}/activities`, { headers: diegoSession.headers })).status()).toBeGreaterThanOrEqual(403);

    // un MEMBER no puede agregar ni quitar
    const add = await request.post(`/api/v1/projects/${s.projectId}/members`, { headers: s.beto.session.headers, data: { userId: s.diego.session.userId, role: 'MEMBER' } });
    expect(add.status()).toBe(403);
    const remove = await request.delete(`/api/v1/projects/${s.projectId}/members/${s.carla.session.userId}`, { headers: s.beto.session.headers });
    expect(remove.status()).toBe(403);
  });

  test('el dueño busca a alguien, lo vincula como visor y luego lo quita; quien fue quitado pierde el acceso', async ({ page, request, browser, baseURL }, info) => {
    const ana = await apiUser(request, 'duenia');
    const visitor = newUser('visita');
    await request.post('/api/v1/auth/register', { data: { email: visitor.email, username: visitor.username, password: 'E2e-Pass123!', firstName: 'Visita', paternalSurname: 'Prueba' } });
    await apiCreateProject(request, ana.session, 'Con Visitas');

    await uiLoginOk(page, ana.user.email);
    await openProject(page, 'Con Visitas');
    await page.getByRole('button', { name: 'Miembros', exact: true }).click();
    const modal = page.locator('app-modal');

    // buscar con menos de 2 caracteres explica qué hacer
    await modal.locator('#userSearch').fill('v');
    await expect(modal.getByText('Escribe al menos 2 caracteres para buscar.')).toBeVisible();

    await modal.locator('#userSearch').fill(visitor.email);
    const row = modal.locator('.search-results .user-row', { hasText: visitor.email });
    await expect(row).toBeVisible();
    await modal.locator('select').first().selectOption('VIEWER');
    await row.getByRole('button', { name: 'Vincular' }).click();
    await expect(row.getByText('Ya vinculado')).toBeVisible();
    await expect(modal.locator('.members-list')).toContainText(visitor.username);
    await expect(modal.locator('.members-list .user-row', { hasText: visitor.username })).toContainText('VIEWER');
    await shot(page, info, 'visor-vinculado');

    // la visita ve el proyecto
    const ctx = await browser.newContext({ baseURL });
    const visitPage = await ctx.newPage();
    await uiLoginOk(visitPage, visitor.email);
    await expect(visitPage.locator('.project-card', { hasText: 'Con Visitas' })).toBeVisible();

    // el dueño la quita
    await modal.locator('.members-list .user-row', { hasText: visitor.username }).getByRole('button', { name: 'Quitar' }).click();
    await expect(modal.locator('.members-list')).not.toContainText(visitor.username);
    await visitPage.reload();
    await expect(visitPage.locator('.project-card', { hasText: 'Con Visitas' })).toHaveCount(0);
    await ctx.close();
  });
});
