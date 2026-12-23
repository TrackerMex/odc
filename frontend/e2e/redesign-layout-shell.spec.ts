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
        const { scroll, client, overflow } = await page.evaluate(() => ({
          scroll: document.documentElement.scrollWidth,
          client: document.documentElement.clientWidth,
          overflow: ['html', 'body', '.odc-app-shell'].map(
            (selector) =>
              getComputedStyle(document.querySelector(selector)!).overflowX,
          ),
        }))
        expect(scroll, `${route} con ${state}`).toBeLessThanOrEqual(client)
        expect(overflow, `${route} sin ocultar desbordes`).toEqual([
          'visible',
          'visible',
          'visible',
        ])
      }

      await expect(toggle(page)).toHaveAttribute(
        'aria-expanded',
        String(!isPhone),
      )
      await expectNoScroll('el sidebar en su estado inicial')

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
