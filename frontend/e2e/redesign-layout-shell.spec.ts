import { expect, test } from '@playwright/test'
import type { BrowserContext, Page } from '@playwright/test'

// Requiere la cuenta de Operaciones sembrada y al menos una ODC. Un solo inicio de
// sesión para todo el archivo: el backend admite cinco por cuenta cada 15 minutos.
test.describe.configure({ mode: 'default' })

let cookies: Awaited<ReturnType<BrowserContext['cookies']>>
let orderId: string

test.beforeAll(async ({ browser }, testInfo) => {
  const context = await browser.newContext({
    baseURL: testInfo.project.use.baseURL,
  })
  const signIn = await context.request.post('/api/auth/login', {
    data: {
      email: 'ops@odc.local',
      password: process.env.SEED_PASSWORD ?? 'odc-dev-password',
    },
  })
  expect(signIn.ok()).toBe(true)
  const { items } = await (await context.request.get('/api/odcs?page=1')).json()
  expect(items.length, 'hay una ODC para abrir el detalle').toBeGreaterThan(0)
  orderId = items[0].id
  cookies = await context.cookies()
  await context.close()
})

test.beforeEach(async ({ context }) => {
  await context.addCookies(cookies)
})

async function openRoute(page: Page, route: string) {
  await page.goto(route)
  await page.waitForLoadState('networkidle')
}

const header = (page: Page) => page.locator('.odc-app-shell > main > header')
const toggle = (page: Page) =>
  header(page).getByRole('button', { name: 'Alternar navegación' })
const phoneSidebar = (page: Page) =>
  page.getByRole('dialog', { name: 'Navegación' })

for (const width of [320, 375, 768, 1024, 1440]) {
  test(`redesign-layout-shell R10: sin scroll horizontal a ${width} px`, async ({
    page,
  }) => {
    test.setTimeout(120_000)
    await page.setViewportSize({ width, height: 900 })
    const isPhone = width < 768

    for (const [route, title] of [
      ['/', 'Resumen ejecutivo'],
      ['/tasks', 'Mis tareas'],
      ['/odcs/new', 'Nueva orden'],
      [`/odcs/${orderId}`, 'Detalle de orden'],
      ['/monthly-summary', 'Resumen mensual'],
    ]) {
      await openRoute(page, route)
      const expectNoScroll = async (state: string) => {
        const { scroll, client } = await page.evaluate(() => ({
          scroll: document.documentElement.scrollWidth,
          client: document.documentElement.clientWidth,
        }))
        expect(scroll, `${route} con ${state}`).toBeLessThanOrEqual(client)
      }

      await expect(toggle(page)).toHaveAttribute(
        'aria-expanded',
        String(!isPhone),
      )
      await expectNoScroll('el sidebar en su estado inicial')
      // Sin diálogo abierto: Base UI bloquea el scroll de body mientras hay uno.
      for (const selector of ['html', 'body', '.odc-app-shell'])
        await expect(page.locator(selector)).toHaveCSS('overflow-x', 'visible')

      // El título cede espacio; los controles no salen de la barra ni se pisan.
      const location = header(page).locator('span[aria-current="page"]')
      await expect(location).toHaveText(title)
      await expect(location).toHaveCSS('text-overflow', 'ellipsis')
      const bar = (await header(page).boundingBox())!
      const boxes = await header(page)
        .locator('a, button, span[aria-current="page"]')
        .evaluateAll((elements) =>
          elements
            .map((element) => element.getBoundingClientRect())
            .filter((box) => box.width > 0)
            .map(({ left, right }) => ({ left, right })),
        )
      for (const [index, box] of boxes.entries()) {
        expect(box.right, route).toBeLessThanOrEqual(bar.x + bar.width)
        if (index > 0)
          expect(box.left, route).toBeGreaterThanOrEqual(boxes[index - 1].right)
      }

      if (isPhone) {
        for (const control of await header(page).locator('a, button').all()) {
          if (!(await control.isVisible())) continue
          const box = (await control.boundingBox())!
          expect(box.width, route).toBeGreaterThanOrEqual(44)
          expect(box.height, route).toBeGreaterThanOrEqual(44)
        }
      }

      await toggle(page).click()
      if (isPhone) {
        const links = phoneSidebar(page).getByRole('link')
        await expect(links).toHaveCount(4)
        for (const link of await links.all()) {
          const box = (await link.boundingBox())!
          expect(box.width, route).toBeGreaterThanOrEqual(44)
          expect(box.height, route).toBeGreaterThanOrEqual(44)
        }
        await expectNoScroll('el sidebar abierto')
        await page.keyboard.press('Escape')
      } else {
        await expect(toggle(page)).toHaveAttribute('aria-expanded', 'false')
        await expectNoScroll('el sidebar cerrado')
        await toggle(page).click()
      }
    }
  })
}

test('redesign-layout-shell R3: un solo enlace del sidebar activo por ruta', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  const navigation = page.getByRole('navigation', {
    name: 'Navegación principal',
  })
  for (const [route, name] of [
    ['/', 'Resumen ejecutivo'],
    ['/tasks', 'Mis tareas'],
    ['/odcs/new', 'Nueva orden'],
    ['/monthly-summary', 'Resumen mensual'],
  ]) {
    await openRoute(page, route)
    const current = navigation.locator('[aria-current="page"]')
    await expect(current).toHaveCount(1)
    await expect(current).toHaveAccessibleName(name)
    await expect(current).toHaveCSS('font-weight', '500')
  }
  await openRoute(page, `/odcs/${orderId}`)
  await expect(navigation.locator('[aria-current="page"]')).toHaveCount(0)
})

test('redesign-layout-shell R8: la barra se recorre y se opera con teclado', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await openRoute(page, '/tasks')
  const bar = header(page)
  const notifications = bar.getByRole('button', { name: /notificaciones/i })
  const user = bar.getByRole('button', { name: /Operaciones$/ })
  const stops = [
    toggle(page),
    bar.getByRole('link', { name: 'TrackerMex' }),
    bar.getByRole('link', { name: 'Crear nueva orden' }),
    notifications,
    bar.getByRole('button', { name: /modo (claro|oscuro)/i }),
    user,
  ]
  await toggle(page).focus()
  for (const [index, stop] of stops.entries()) {
    if (index > 0) await page.keyboard.press('Tab')
    await expect(stop).toBeFocused()
    // Los botones dibujan el foco con anillo; el enlace de ubicación, con outline.
    await expect
      .poll(() =>
        stop.evaluate((element) => {
          const { boxShadow, outlineStyle, outlineWidth } =
            getComputedStyle(element)
          return (
            /\b[1-9]\d*px(?:,|$)/.test(boxShadow) ||
            (outlineStyle !== 'none' && outlineWidth !== '0px')
          )
        }),
      )
      .toBe(true)
  }

  const popup = page.getByRole('menu')
  for (const trigger of [notifications, user]) {
    await trigger.focus()
    await page.keyboard.press('Enter')
    await expect(popup).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(popup).toBeHidden()
    await expect(trigger).toBeFocused()
  }
})

test('redesign-layout-shell R9: el sidebar del teléfono es un diálogo que devuelve el foco', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await openRoute(page, '/')
  const dialog = phoneSidebar(page)
  await expect(dialog).toBeHidden()

  for (const close of [
    () => page.keyboard.press('Escape'),
    () => dialog.getByRole('button', { name: 'Cerrar navegación' }).click(),
    () => page.mouse.click(365, 400),
  ]) {
    await toggle(page).focus()
    await page.keyboard.press('Enter')
    await expect(dialog).toBeVisible()
    await expect(dialog).toHaveAccessibleDescription(
      'Destinos de ODC disponibles para tu rol.',
    )
    await expect(dialog.locator(':focus')).toHaveCount(1)
    await close()
    await expect(dialog).toBeHidden()
    await expect(toggle(page)).toBeFocused()
  }

  await toggle(page).click()
  await dialog.getByRole('link', { name: 'Mis tareas' }).click()
  await expect(page).toHaveURL(/\/tasks\b/)
  await expect(dialog).toBeHidden()
})
