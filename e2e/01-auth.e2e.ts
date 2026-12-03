import { expect, test } from '@playwright/test';
import { apiRegister, newUser, PASSWORD, shot, uiLogin, uiLoginOk, uiRegister } from './support/helpers';

test.describe('Autenticación', () => {
  test('registro: cada campo obligatorio explica qué falta, con ejemplos de entradas inválidas', async ({ page }, info) => {
    await page.goto('/auth/register');
    const submit = page.locator('button[type="submit"]');

    // Ejemplo 1: formulario vacío → el botón está deshabilitado y, al tocar cada campo, se explica qué falta
    await expect(submit).toBeDisabled();
    for (const id of ['#firstName', '#paternalSurname', '#username', '#email', '#password', '#confirmPassword']) {
      await page.locator(id).focus();
      await page.locator(id).blur();
    }
    await expect(page.getByText('Primer nombre requerido.')).toBeVisible();
    await expect(page.getByText('Apellido paterno requerido.')).toBeVisible();
    await expect(page.getByText('Nombre de usuario requerido.')).toBeVisible();
    await expect(page.getByText('Correo electrónico requerido.')).toBeVisible();
    await expect(page.getByText('Contraseña requerida.')).toBeVisible();

    // Ejemplo 2: valores que existen pero son inválidos
    await page.locator('#username').fill('ab'); // 2 caracteres
    await page.locator('#email').fill('no-es-un-correo');
    await page.locator('#password').fill('corta'); // 5 caracteres
    await page.locator('#confirmPassword').fill('otra-distinta');
    await expect(page.getByText('Mínimo 3 caracteres.')).toBeVisible();
    await expect(page.getByText('Correo inválido.')).toBeVisible();
    await expect(page.getByText('Mínimo 8 caracteres.')).toBeVisible();
    await expect(page.getByText('Las contraseñas no coinciden.')).toBeVisible();
    await shot(page, info, 'registro-errores');
  });

  test('registro: un correo ya usado se rechaza con un mensaje claro', async ({ page, request }) => {
    const user = newUser('repetido');
    await apiRegister(request, user);

    await page.goto('/auth/register');
    await page.locator('#firstName').fill('Otra');
    await page.locator('#paternalSurname').fill('Persona');
    await page.locator('#username').fill(`${user.username}_b`);
    await page.locator('#email').fill(user.email); // mismo correo
    await page.locator('#password').fill(PASSWORD);
    await page.locator('#confirmPassword').fill(PASSWORD);
    await page.locator('button[type="submit"]').click();

    await expect(page).toHaveURL(/auth\/register/);
    await expect(page.locator('app-alert')).toBeVisible();
  });

  test('registro correcto lleva al login y se puede entrar; el nombre y Kibo aparecen', async ({ page }, info) => {
    const user = newUser('nuevo');
    await uiRegister(page, user);
    await uiLoginOk(page, user.email);
    await expect(page.getByText(`${user.firstName} Prueba`).first()).toBeVisible();
    await expect(page.getByTestId('companion-panel')).toBeVisible();
    await shot(page, info, 'primer-ingreso');
  });

  test('login: contraseña incorrecta y correo inexistente dan error y no abren sesión', async ({ page, request }) => {
    const user = newUser('login');
    await apiRegister(request, user);

    // Ejemplo 1: correo correcto, contraseña incorrecta
    await uiLogin(page, user.email, 'Contraseña-Incorrecta1');
    await expect(page.locator('app-alert')).toBeVisible();
    await expect(page).toHaveURL(/auth\/login/);

    // Ejemplo 2: correo que no existe
    await uiLogin(page, 'e2e_nadie_999@test.local', PASSWORD);
    await expect(page.locator('app-alert')).toBeVisible();
    await expect(page).toHaveURL(/auth\/login/);
  });

  test('login: los campos vacíos o con formato inválido se validan en el formulario', async ({ page }) => {
    await page.goto('/auth/login');
    await expect(page.locator('button[type="submit"]')).toBeDisabled();
    for (const id of ['#email', '#password']) {
      await page.locator(id).focus();
      await page.locator(id).blur();
    }
    await expect(page.getByText('El correo es requerido.')).toBeVisible();
    await expect(page.getByText('La contraseña es requerida.')).toBeVisible();
    await page.locator('#email').fill('sin-arroba');
    await expect(page.getByText('Ingresa un correo electrónico válido.')).toBeVisible();
  });

  test('guard: sin sesión, cualquier ruta privada redirige al login (ejemplos: proyectos, tienda, ficha, admin)', async ({ page }) => {
    for (const route of ['/projects', '/shop', '/profile', '/my-activities', '/admin', '/focus/camp']) {
      await page.goto(route);
      await expect(page, `ruta ${route}`).toHaveURL(/auth\/login/);
    }
  });

  test('la sesión se conserva al recargar y se cierra con "Salir"', async ({ page, request }) => {
    const user = newUser('sesion');
    await apiRegister(request, user);
    await uiLoginOk(page, user.email);

    await page.reload();
    await expect(page).toHaveURL(/\/projects$/);
    await expect(page.getByTestId('companion-panel')).toBeVisible();

    await page.getByRole('button', { name: 'Salir' }).click();
    await expect(page).toHaveURL(/auth\/login/);
    await page.goto('/projects');
    await expect(page).toHaveURL(/auth\/login/);
  });

  test('un jugador normal no puede entrar a administración; el administrador sí', async ({ page, request }) => {
    const user = newUser('noadmin');
    await apiRegister(request, user);
    await uiLoginOk(page, user.email);
    await page.goto('/admin');
    await expect(page).not.toHaveURL(/\/admin/);

    await page.getByRole('button', { name: 'Salir' }).click();
    await expect(page).toHaveURL(/auth\/login/);
    await uiLogin(page, 'demo.admin@gamijira.demo', 'Demo1234!');
    await expect(page).toHaveURL(/\/admin/);
    await page.goto('/admin');
    await expect(page).toHaveURL(/\/admin/);
  });
});
