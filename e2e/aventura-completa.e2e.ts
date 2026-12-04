import fs from 'node:fs';
import path from 'node:path';
import { expect, Page, test } from '@playwright/test';

const SHOTS = path.resolve(__dirname, 'screenshots');
let shotCounter = 0;
/** Una captura por paso: quedan en e2e/screenshots/ (ignoradas por git) para revisar la aventura sin abrir el navegador. */
async function shot(page: Page, name: string): Promise<void> {
  fs.mkdirSync(SHOTS, { recursive: true });
  shotCounter += 1;
  await page.screenshot({ path: path.join(SHOTS, `${String(shotCounter).padStart(2, '0')}-${name}.png`) });
}


const PASSWORD = 'E2e-Pass123!';
const stamp = Date.now();
const owner = { username: `e2e_${stamp}_hero`, email: `e2e_${stamp}_hero@test.local`, firstName: 'Heroe' };
const mate = { username: `e2e_${stamp}_mate`, email: `e2e_${stamp}_mate@test.local`, firstName: 'Mate' };
const projectName = `Mazmorra ${stamp}`;

async function register(page: Page, user: typeof owner): Promise<void> {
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

async function login(page: Page, email: string): Promise<void> {
  await page.goto('/auth/login');
  await page.locator('#email').fill(email);
  await page.locator('#password').fill(PASSWORD);
  await page.locator('button[type="submit"]').click();
  await expect(page).toHaveURL(/\/projects$/);
}

const coins = async (page: Page): Promise<number> => Number((await page.locator('.coin-amount').first().innerText()).trim());

async function createDaily(page: Page, title: string): Promise<void> {
  await page.getByRole('button', { name: /Nueva Actividad|Crear Primera Actividad/ }).first().click();
  await page.locator('#title').fill(title);
  await page.getByText('Hábito Recurrente').click();
  await page.locator('#recurrenceFreq').selectOption('DAILY');
  await page.getByRole('button', { name: 'Crear Actividad', exact: true }).click();
  await expect(page.locator('#title')).toBeHidden();
}

async function complete(page: Page, title: string): Promise<{ xpEarned: number; coinsEarned: number; coinBalance: number }> {
  const card = page.locator('app-activity-card', { hasText: title });
  const [response] = await Promise.all([
    page.waitForResponse((r) => /\/activities\/[^/]+\/complete$/.test(r.url()) && r.request().method() === 'POST'),
    card.getByRole('button', { name: 'Completar', exact: true }).click(),
  ]);
  expect(response.status()).toBe(200);
  await expect(card.getByText('Completada')).toBeVisible();
  return (await response.json()) as { xpEarned: number; coinsEarned: number; coinBalance: number };
}

test('aventura completa: del registro a la ficha, pasando por Boss, misiones, tienda, enfoque y cierre de jornada', async ({ browser, page, baseURL }) => {
  let balance = 0;

  await test.step('sin sesión, el guard manda al login y Kibo da la bienvenida', async () => {
    await page.goto('/projects');
    await expect(page).toHaveURL(/auth\/login/);
    await expect(page.getByTestId('login-welcome')).toContainText('aventurero');
  });

  await test.step('registro e inicio de sesión (héroe y compañero)', async () => {
    await register(page, owner);
    const other = await browser.newContext({ baseURL });
    await register(await other.newPage(), mate);
    await other.close();
    await login(page, owner.email);
    await expect(page.getByText(`${owner.firstName} Prueba`).first()).toBeVisible();
    await expect(page.getByTestId('companion-panel')).toBeVisible();
    await expect(page.getByTestId('companion-message')).toBeVisible();
    await shot(page, 'proyectos-y-kibo');
  });

  await test.step('crear un proyecto y vincular al compañero', async () => {
    await page.getByRole('button', { name: /Nuevo Proyecto|Crear mi primer proyecto/ }).first().click();
    const modal = page.locator('app-modal');
    await modal.locator('#projectName').fill(projectName);
    await modal.locator('#projectDescription').fill('Prueba de la aventura completa');
    await modal.getByRole('button', { name: 'Crear Proyecto', exact: true }).click();
    await page.locator('.project-card', { hasText: projectName }).click();
    await expect(page).toHaveURL(/\/projects\/[0-9a-f-]+\/activities$/);

    await page.getByRole('button', { name: 'Miembros', exact: true }).click();
    const members = page.locator('app-modal');
    await members.locator('#userSearch').fill(mate.email);
    const row = members.locator('.search-results .user-row', { hasText: mate.email });
    await expect(row).toBeVisible();
    await row.getByRole('button', { name: 'Vincular' }).click();
    await expect(row.getByText('Ya vinculado')).toBeVisible();
    await shot(page, 'miembros');
    await members.getByRole('button', { name: 'Cerrar', exact: true }).click();
  });

  await test.step('el Boss de la semana aparece con su monstruo y su vida', async () => {
    await expect(page.getByTestId('boss-hud')).toBeVisible();
    await expect(page.locator('app-boss-sprite svg')).toBeVisible();
    await expect(page.getByTestId('boss-hud')).toContainText('Boss de la semana');
  });

  const titles = [1, 2, 3, 4].map((n) => `Hábito ${n} ${stamp}`);
  await test.step('crear cuatro hábitos diarios (sin campo de XP para un usuario normal)', async () => {
    await page.getByRole('button', { name: /Nueva Actividad|Crear Primera Actividad/ }).first().click();
    await expect(page.locator('#xpReward')).toHaveCount(0);
    await page.getByRole('button', { name: 'Cancelar' }).first().click().catch(() => undefined);
    await page.keyboard.press('Escape');
    for (const title of titles) await createDaily(page, title);
    await page.getByRole('button', { name: 'Programación' }).click();
    for (const title of titles) await expect(page.getByText(title).first()).toBeVisible();
    await page.getByRole('button', { name: 'Todas', exact: true }).click();
  });

  await test.step('completar los hábitos da XP y monedas, y baja la vida del Boss', async () => {
    const before = await page.getByTestId('boss-hp').innerText();
    for (const title of titles) {
      const done = await complete(page, title);
      expect(done.xpEarned).toBeGreaterThan(0);
      expect(done.coinsEarned).toBeGreaterThan(0);
      balance = done.coinBalance;
    }
    await expect.poll(() => coins(page)).toBe(balance);
    expect(await page.getByTestId('boss-hp').innerText()).not.toBe(before);
    await shot(page, 'boss-tras-completar');
  });

  await test.step('las misiones del día se cobran una sola vez', async () => {
    await page.getByTestId('nav-daily').click();
    const first = page.getByTestId('quest-FIRST_TASK');
    await expect(first.getByRole('button', { name: /Reclamar 15/ })).toBeVisible();
    await first.getByRole('button', { name: /Reclamar 15/ }).click();
    await expect(first).toContainText('Reclamada');
    await page.getByTestId('quest-THREE_TASKS').getByRole('button', { name: /Reclamar 30/ }).click();
    await expect(page.getByTestId('quest-THREE_TASKS')).toContainText('Reclamada');
    balance += 45;
    await expect.poll(() => coins(page)).toBe(balance);
    await shot(page, 'misiones');
  });

  const pactTitles = [1, 2, 3].map((n) => `Pacto ${n} ${stamp}`);
  await test.step('pacto de enfoque: apostar, completar 3 tareas después de sellar y cobrar 1,5×', async () => {
    await page.getByTestId('contract-stake-40').click();
    await expect(page.getByTestId('contract-confirm')).toContainText('Confirmar pacto · 40 monedas');
    await page.getByTestId('contract-confirm').locator('button').click();
    balance -= 40;
    await expect.poll(() => coins(page)).toBe(balance);
    await expect(page.getByTestId('contract-progress')).toHaveText('0 / 3');
    await shot(page, 'pacto-sellado');

    // las tareas hechas ANTES de sellar no cuentan: hay que completar tres nuevas
    await page.getByTestId('nav-projects').click();
    await page.locator('.project-card', { hasText: projectName }).click();
    for (const title of pactTitles) await createDaily(page, title);
    for (const title of pactTitles) balance = (await complete(page, title)).coinBalance;

    await page.getByTestId('nav-daily').click();
    await expect(page.getByTestId('contract-progress')).toHaveText('3 / 3');
    await page.getByTestId('contract-claim').locator('button').click();
    await expect(page.getByTestId('contract-won')).toContainText('cobraste 60 monedas');
    balance += 60;
    await expect.poll(() => coins(page)).toBe(balance);
    await shot(page, 'pacto-cobrado');
  });

  await test.step('la tienda: comprar con confirmación en línea y ver la mochila', async () => {
    await page.getByTestId('nav-shop').click();
    await expect(page.getByTestId('shop-trust')).toContainText('no se compra XP');
    const freeze = page.getByTestId('shop-row-STREAK_FREEZE');
    await freeze.getByTestId('card-buy').click();
    await freeze.getByTestId('card-confirm').click();
    balance -= 80;
    await expect(page.getByTestId('shop-balance')).toHaveText(String(balance));
    await expect(page.getByTestId('pack-STREAK_FREEZE')).toContainText('x1');
    // una paleta aún no se puede pagar: la tarjeta lo explica
    await page.getByTestId('shop-tab-PALETTE').click();
    await expect(page.getByTestId('shop-row-PALETTE_ARCANE')).toContainText(/Faltan|Nivel/);
    await shot(page, 'tienda-paletas');
  });

  await test.step('avatar por capas: editar lo base, probar un marco, comprarlo y verlo en la barra lateral', async () => {
    await page.getByTestId('shop-tab-AVATAR').click();
    await expect(page.getByTestId('avatar-editor')).toBeVisible();
    const [saved] = await Promise.all([
      page.waitForResponse((r) => r.url().endsWith('/me/avatar') && r.request().method() === 'PATCH'),
      page.getByTestId('hair-color-c3').click(),
    ]);
    expect(saved.status()).toBe(200);
    await expect(page.getByTestId('hair-color-c3')).toHaveAttribute('aria-pressed', 'true');

    const sidebar = page.getByTestId('sidebar-avatar').locator('svg');
    await expect(sidebar).not.toHaveAttribute('aria-label', /marco/);
    const frame = page.getByTestId('shop-row-FRAME_CRIMSON');
    await frame.locator('.head').click();
    await expect(page.getByTestId('avatar-preview-note')).toContainText('Marco carmesí');
    await expect(sidebar).not.toHaveAttribute('aria-label', /marco/); // probar no equipa
    await shot(page, 'avatar-probador');

    await frame.getByTestId('card-buy').click();
    await frame.getByTestId('card-confirm').click();
    balance -= 120;
    await expect(page.getByTestId('shop-balance')).toHaveText(String(balance));
    await frame.getByRole('button', { name: 'Equipar' }).click();
    await expect(sidebar).toHaveAttribute('aria-label', /marco/);

    await page.reload();
    await expect(page.getByTestId('sidebar-avatar').locator('svg')).toHaveAttribute('aria-label', /marco/);
    await page.getByTestId('shop-tab-AVATAR').click();
    await expect(page.getByTestId('hair-color-c3')).toHaveAttribute('aria-pressed', 'true');
    await shot(page, 'avatar-equipado');
  });

  await test.step('recompensa real propia: crear, canjear y que no entre al inventario', async () => {
    await page.getByTestId('shop-tab-CUSTOM').click();
    await page.getByTestId('custom-new').click();
    await page.locator('input[name=title]').fill('Tarde de cine');
    await page.locator('input[name=price]').fill('20');
    await page.getByRole('button', { name: 'Crear recompensa' }).click();
    const card = page.locator('[data-testid^="shop-row-"]', { hasText: 'Tarde de cine' });
    await card.getByTestId('card-buy').click();
    await card.getByTestId('card-confirm').click();
    balance -= 20;
    await expect(page.getByTestId('shop-balance')).toHaveText(String(balance));
    await expect(page.getByTestId('shop-notice')).toContainText('Canjeaste «Tarde de cine»');
    await expect(page.getByTestId('shop-backpack')).not.toContainText('Tarde de cine');
    await shot(page, 'recompensa-propia');
  });

  await test.step('modo enfoque: iniciar, cronómetro en pantalla completa y abandonar con confirmación', async () => {
    await page.getByTestId('focus-start').click();
    await expect(page).toHaveURL(/\/focus\/[0-9a-f-]+$/);
    await expect(page.locator('app-sidebar')).toHaveCount(0);
    await expect(page.getByTestId('focus-clock')).toHaveText(/^(25:00|24:5\d)$/);
    await expect(page.getByTestId('focus-complete').locator('button')).toBeDisabled();
    await shot(page, 'enfoque');
    await page.getByTestId('focus-abandon').click();
    await page.getByRole('button', { name: 'Confirmar abandono' }).click();
    await expect(page.locator('main')).toContainText('Enfoque abandonado');
    await page.getByRole('button', { name: 'Volver al trabajo' }).click();
  });

  await test.step('cierre de jornada: resumen del día y sin pases de descanso todavía', async () => {
    await page.getByTestId('camp-link').click();
    await expect(page).toHaveURL(/\/focus\/camp$/);
    await expect(page.getByTestId('camp-completed')).toHaveText('7');
    await expect(page.getByTestId('camp-streak')).toContainText('Protegida');
    await expect(page.getByTestId('camp-rest')).toContainText('Sin pases de descanso');
    await shot(page, 'cierre-de-jornada');
    await page.getByRole('button', { name: 'Volver al trabajo' }).click();
  });

  await test.step('ficha y libro contable: maestrías y un libro que cuadra con el saldo', async () => {
    await page.getByTestId('nav-profile').click();
    await expect(page.getByTestId('mastery-CONSISTENCY')).toContainText('7 tareas');
    await expect(page.getByTestId('profile-avatar').locator('svg')).toHaveAttribute('aria-label', /marco/);
    const rows = page.getByTestId('ledger-row');
    await expect(rows.first()).toBeVisible();
    const all = (await rows.allInnerTexts()).join('\n');
    expect(all).toContain('Tarea completada');
    expect(all).toContain('Misión del día');
    expect(all).toContain('Compra en la tienda · Congelador de racha');
    expect(all).toContain('Compra en la tienda · Tarde de cine');
    expect(all).toContain('Apuesta del pacto de enfoque');
    expect(all).toContain('Pago del pacto de enfoque');
    expect(all).toContain('Compra en la tienda · Marco carmesí');
    // el saldo de la fila más reciente es el saldo actual y coincide con lo calculado paso a paso
    await expect(rows.first().locator('td').last()).toHaveText(String(balance));
    await expect(page.getByTestId('profile-coins')).toContainText(String(balance));
    await shot(page, 'ficha-y-libro');
  });

  await test.step('los informes del proyecto cargan con sus indicadores', async () => {
    await page.getByTestId('nav-projects').click();
    await page.locator('.project-card', { hasText: projectName }).click();
    await page.getByRole('button', { name: 'Ver Reportes' }).click();
    await expect(page).toHaveURL(/\/reports$/);
    await expect(page.getByText('TAREAS CUMPLIDAS', { exact: false }).first()).toBeVisible();
    await shot(page, 'reportes');
  });

  await test.step('cerrar sesión devuelve al login', async () => {
    await page.getByRole('button', { name: 'Salir' }).click();
    await expect(page).toHaveURL(/auth\/login/);
  });

  await test.step('el compañero ve el proyecto compartido', async () => {
    const ctx = await browser.newContext({ baseURL, viewport: { width: 1440, height: 900 } });
    const matePage = await ctx.newPage();
    await login(matePage, mate.email);
    await expect(matePage.locator('.project-card', { hasText: projectName })).toBeVisible();
    await ctx.close();
  });

});
