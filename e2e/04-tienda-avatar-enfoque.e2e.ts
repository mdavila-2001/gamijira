import { APIRequestContext, expect, test } from '@playwright/test';
import { apiUser, db, dbState, Session, shot, uiLoginOk } from './support/helpers';

const API = '/api/v1';

interface Item { id: string; code: string | null; price: number; levelRequired?: number; scope?: string }

async function shopItems(request: APIRequestContext, s: Session): Promise<Item[]> {
  const res = await request.get(`${API}/shop`, { headers: s.headers });
  expect(res.status()).toBe(200);
  return ((await res.json()) as { items: Item[] }).items;
}
const byCode = (items: Item[], code: string): Item => {
  const it = items.find((i) => i.code === code);
  if (!it) throw new Error(`Sin artículo ${code}`);
  return it;
};

test.describe('Tienda y economía', () => {
  test('comprar un consumible descuenta el saldo y cuadra el libro', async ({ request }) => {
    const { user, session } = await apiUser(request, 'buy');
    db('fund', user.email, 200);
    const freeze = byCode(await shopItems(request, session), 'STREAK_FREEZE');
    const res = await request.post(`${API}/shop/purchase`, { headers: session.headers, data: { itemId: freeze.id } });
    expect(res.status(), await res.text()).toBeLessThan(300);
    const st = dbState(user.email);
    expect(st.coinBalance).toBe(200 - freeze.price);
    expect(st.ledgerSum).toBe(st.coinBalance);
  });

  test('saldo insuficiente y nivel insuficiente se rechazan sin mover monedas', async ({ request }) => {
    const { user, session } = await apiUser(request, 'poor');
    const items = await shopItems(request, session);
    const poor = await request.post(`${API}/shop/purchase`, { headers: session.headers, data: { itemId: byCode(items, 'STREAK_FREEZE').id } });
    expect(poor.status()).toBeGreaterThanOrEqual(400);
    db('fund', user.email, 1000);
    const locked = await request.post(`${API}/shop/purchase`, { headers: session.headers, data: { itemId: byCode(items, 'FRAME_GOLD').id } });
    expect(locked.status()).toBeGreaterThanOrEqual(400);
    const st = dbState(user.email);
    expect(st.coinBalance).toBe(1000);
    expect(st.ledgerSum).toBe(st.coinBalance);
  });

  test('un cosmético no se compra dos veces; equipar y desequipar', async ({ request }) => {
    const { user, session } = await apiUser(request, 'cosm');
    db('fund', user.email, 500);
    const visor = byCode(await shopItems(request, session), 'VISOR_TACTICAL');
    expect((await request.post(`${API}/shop/purchase`, { headers: session.headers, data: { itemId: visor.id } })).status()).toBeLessThan(300);
    expect((await request.post(`${API}/shop/purchase`, { headers: session.headers, data: { itemId: visor.id } })).status()).toBeGreaterThanOrEqual(400);
    const eq = await request.post(`${API}/shop/equip`, { headers: session.headers, data: { itemId: visor.id, equipped: true } });
    expect(eq.status(), await eq.text()).toBeLessThan(300);
    const av = (await (await request.get(`${API}/me/avatar`, { headers: session.headers })).json()) as { loadout?: { eyewear?: unknown } };
    expect(JSON.stringify(av)).toContain('VISOR_TACTICAL'.toLowerCase().includes('visor') ? 'eyewear' : '');
    const off = await request.post(`${API}/shop/equip`, { headers: session.headers, data: { itemId: visor.id, equipped: false } });
    expect(off.status()).toBeLessThan(300);
  });

  test('equipar algo que no se posee → error', async ({ request }) => {
    const { session } = await apiUser(request, 'noown');
    const crown = byCode(await shopItems(request, session), 'HAT_CROWN');
    const res = await request.post(`${API}/shop/equip`, { headers: session.headers, data: { itemId: crown.id, equipped: true } });
    expect(res.status()).toBeGreaterThanOrEqual(400);
  });

  test('avatar: claves fuera de catálogo se rechazan (400) y las válidas se guardan', async ({ request }) => {
    const { session } = await apiUser(request, 'avt');
    const bad = await request.patch(`${API}/me/avatar`, { headers: session.headers, data: { skinTone: '#ff0000' } });
    expect(bad.status()).toBe(400);
    const ok = await request.patch(`${API}/me/avatar`, { headers: session.headers, data: { hairColor: 'c3' } });
    expect(ok.status(), await ok.text()).toBeLessThan(300);
  });

  test('tienda en la interfaz: saldo, lista y compra con confirmación', async ({ page, request }, info) => {
    const { user } = await apiUser(request, 'shopui');
    db('fund', user.email, 300);
    await uiLoginOk(page, user.email);
    await page.getByTestId('nav-shop').click();
    await expect(page.getByTestId('shop-balance')).toContainText('300');
    await shot(page, info, 'tienda');
    await page.getByTestId('shop-row-STREAK_FREEZE').click();
    await page.getByTestId('card-buy').click();
    await page.getByTestId('card-confirm').click();
    await expect(page.getByTestId('shop-balance')).toContainText('220');
    expect(dbState(user.email).coinBalance).toBe(220);
    await shot(page, info, 'tras-compra');
  });
});

test.describe('Recompensas propias', () => {
  test('crear, canjear varias veces, borrar y aislamiento entre usuarios', async ({ request }) => {
    const a = await apiUser(request, 'cra');
    const b = await apiUser(request, 'crb');
    db('fund', a.user.email, 200);
    const created = await request.post(`${API}/shop/custom-rewards`, { headers: a.session.headers, data: { title: 'Ver un capítulo', price: 50 } });
    expect(created.status(), await created.text()).toBeLessThan(300);
    const { id } = (await created.json()) as { id: string };

    expect((await request.post(`${API}/shop/purchase`, { headers: a.session.headers, data: { itemId: id } })).status()).toBeLessThan(300);
    expect((await request.post(`${API}/shop/purchase`, { headers: a.session.headers, data: { itemId: id } })).status()).toBeLessThan(300);
    const st = dbState(a.user.email);
    expect(st.coinBalance).toBe(100);
    expect(st.ledgerSum).toBe(st.coinBalance);

    // otro usuario: 404, no revela que existe
    expect((await request.post(`${API}/shop/purchase`, { headers: b.session.headers, data: { itemId: id } })).status()).toBe(404);
    expect((await request.delete(`${API}/shop/custom-rewards/${id}`, { headers: b.session.headers })).status()).toBe(404);

    expect((await request.delete(`${API}/shop/custom-rewards/${id}`, { headers: a.session.headers })).status()).toBeLessThan(300);
  });

  test('validaciones: título corto y precio fuera de rango', async ({ request }) => {
    const { session } = await apiUser(request, 'crv');
    for (const data of [{ title: 'ab', price: 50 }, { title: 'Premio válido', price: 5 }, { title: 'Premio válido', price: 99999 }]) {
      const r = await request.post(`${API}/shop/custom-rewards`, { headers: session.headers, data });
      expect(r.status(), JSON.stringify(data)).toBeGreaterThanOrEqual(400);
    }
  });

  test('en la interfaz: crear una recompensa propia', async ({ page, request }, info) => {
    const { user } = await apiUser(request, 'crui');
    await uiLoginOk(page, user.email);
    await page.getByTestId('nav-shop').click();
    await page.getByTestId('shop-tab-CUSTOM').click();
    await page.getByTestId('custom-new').click();
    await page.locator('input[name=title]').fill('Una pizza el viernes');
    await page.locator('input[name=price]').fill('120');
    await page.getByRole('button', { name: 'Crear recompensa' }).click();
    await expect(page.getByRole('heading', { name: 'Una pizza el viernes' })).toBeVisible();
    await shot(page, info, 'recompensa-propia');
  });
});

test.describe('Enfoque, descanso y Kibo', () => {
  test('sesión de enfoque: completar antes de tiempo se rechaza; abandonar funciona', async ({ request }) => {
    const { session } = await apiUser(request, 'foc');
    const start = await request.post(`${API}/focus`, { headers: session.headers, data: { minutes: 25 } });
    expect(start.status(), await start.text()).toBeLessThan(300);
    const { id } = (await start.json()) as { id: string };
    expect((await request.post(`${API}/focus/${id}/complete`, { headers: session.headers })).status()).toBe(400);
    expect((await request.post(`${API}/focus/${id}/abandon`, { headers: session.headers })).status()).toBeLessThan(300);
    expect((await request.get(`${API}/focus/${id}`, { headers: session.headers })).status()).toBe(200);
  });

  test('enfoque en la interfaz: iniciar muestra el reloj y abandonar vuelve', async ({ page, request }, info) => {
    const { user } = await apiUser(request, 'focui');
    await uiLoginOk(page, user.email);
    await page.getByTestId('focus-start').first().click();
    await expect(page.getByTestId('focus-clock')).toBeVisible();
    await shot(page, info, 'enfoque');
    await page.getByTestId('focus-abandon').click();
    await page.getByRole('button', { name: 'Confirmar abandono' }).click();
    await expect(page.getByTestId('focus-clock')).toBeHidden();
  });

  test('día de descanso: sin pase se rechaza; con pase se programa y se descuenta', async ({ request }) => {
    const { user, session } = await apiUser(request, 'rest');
    expect((await request.post(`${API}/me/rest-day`, { headers: session.headers })).status()).toBeGreaterThanOrEqual(400);
    db('level', user.email, 5);
    db('give', user.email, 'REST_DAY', 1);
    const ok = await request.post(`${API}/me/rest-day`, { headers: session.headers });
    expect(ok.status(), await ok.text()).toBeLessThan(300);
    expect((await request.post(`${API}/me/rest-day`, { headers: session.headers })).status()).toBeGreaterThanOrEqual(400);
  });

  test('Kibo responde con un mensaje y el campamento carga', async ({ page, request }, info) => {
    const { user } = await apiUser(request, 'kibo');
    await uiLoginOk(page, user.email);
    await expect(page.getByTestId('companion-panel')).toBeVisible();
    await expect(page.getByTestId('companion-message')).not.toBeEmpty();
    await page.goto('/focus/camp');
    await expect(page.getByTestId('camp-page')).toBeVisible();
    await shot(page, info, 'campamento');
  });
});
