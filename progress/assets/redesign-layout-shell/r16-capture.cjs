// Capturas y mediciones de R16. Requiere el stack levantado y las cuentas sembradas.
// Uso: node r16-capture.cjs <repo> <urlFrontend> <dirCapturas>
const { writeFileSync } = require("node:fs");
const [, , repo, baseURL, out] = process.argv;
const { chromium } = require(`${repo}/frontend/node_modules/@playwright/test`);

const ROLES = ["ops", "admin", "dg"];
const WIDTHS = [375, 768, 1024, 1440];
const THEMES = ["light", "dark"];
const CONTROLS = {
  input: 'main input[data-slot="input"]:visible',
  textarea: 'main textarea[data-slot="textarea"]:visible',
  select: 'main [data-slot="select-trigger"]:visible',
};
const password = process.env.SEED_PASSWORD ?? "odc-dev-password";
// `caret: 'initial'`: por defecto Playwright escribe un estilo en línea en los campos,
// y React lo denuncia como diferencia de hidratación.
const result = { matrix: [], controls: [], console: [] };

async function open(page, route) {
  await page.goto(route);
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(500);
  // El botón de las DevTools de TanStack solo existe en desarrollo.
  await page.addStyleTag({
    content:
      '[class*="tsqd"],[data-testid="tanstack_devtools"],#tanstack_devtools{display:none!important}',
  });
}

// Contraste pintado entre el borde del control y la superficie opaca que lo rodea.
const measure = (element) => {
  const context = Object.assign(document.createElement("canvas"), {
    width: 1,
    height: 1,
  }).getContext("2d", { willReadFrequently: true });
  const paint = (...colors) => {
    context.clearRect(0, 0, 1, 1);
    for (const color of colors) {
      context.fillStyle = color;
      context.fillRect(0, 0, 1, 1);
    }
    return [...context.getImageData(0, 0, 1, 1).data];
  };
  const luminance = (rgb) => {
    const [r, g, b] = rgb
      .slice(0, 3)
      .map((v) => v / 255)
      .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const ratio = (a, b) => {
    const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return Number(((hi + 0.05) / (lo + 0.05)).toFixed(2));
  };
  const hex = (rgb) =>
    "#" +
    rgb
      .slice(0, 3)
      .map((v) => v.toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase();
  let parent = element.parentElement;
  while (paint(getComputedStyle(parent).backgroundColor)[3] < 255)
    parent = parent.parentElement;
  const outside = getComputedStyle(parent).backgroundColor;
  const style = getComputedStyle(element);
  const border = paint(outside, style.borderTopColor);
  const inside = paint(outside, style.backgroundColor);
  return {
    border: hex(border),
    outside: hex(paint(outside)),
    inside: hex(inside),
    borderVsOutside: ratio(border, paint(outside)),
    borderVsInside: ratio(border, inside),
    opacity: style.opacity,
  };
};

(async () => {
  const browser = await chromium.launch();
  result.browser = `Chromium ${browser.version()}`;
  for (const role of ROLES) {
    const context = await browser.newContext({ baseURL });
    const signIn = await context.request.post("/api/auth/login", {
      data: { email: `${role}@odc.local`, password },
    });
    if (!signIn.ok()) throw new Error(`login ${role}: ${signIn.status()}`);
    const page = await context.newPage();
    page.on("console", (message) => {
      if (message.type() === "error")
        result.console.push(`${role}: ${message.text()}`);
    });
    page.on("pageerror", (error) => result.console.push(`${role}: ${error}`));
    for (const theme of THEMES) {
      await open(page, "/tasks");
      await page.evaluate(
        (value) => localStorage.setItem("odc-theme", value),
        theme,
      );
      for (const width of WIDTHS) {
        await page.setViewportSize({ width, height: 800 });
        await open(page, "/tasks");
        const file = `${role}-${width}-${theme}.png`;
        await page.screenshot({ caret: "initial", path: `${out}/${file}` });
        result.matrix.push({
          file,
          ...(await page.evaluate(() => {
            const title = document.querySelector(
              ".odc-app-shell header span[aria-current]",
            );
            return {
              dark: document.documentElement.classList.contains("dark"),
              scrollWidth: document.documentElement.scrollWidth,
              clientWidth: document.documentElement.clientWidth,
              title: `${title.clientWidth}/${title.scrollWidth}`,
            };
          })),
        });
      }
      if (role !== "ops") continue;

      await page.setViewportSize({ width: 375, height: 800 });
      await open(page, "/tasks");
      await page.locator(".odc-app-shell header button").first().click();
      await page.waitForTimeout(500);
      await page.screenshot({
        caret: "initial",
        path: `${out}/ops-375-${theme}-sidebar.png`,
      });
      await page.setViewportSize({ width: 1440, height: 800 });
      await open(page, "/tasks");
      await page.locator(".odc-app-shell header button").first().click();
      await page.waitForTimeout(500);
      await page.screenshot({
        caret: "initial",
        path: `${out}/ops-1440-${theme}-colapsado.png`,
      });
      await page.locator(".odc-app-shell header button").last().click();
      await page.waitForTimeout(300);
      await page.screenshot({
        caret: "initial",
        path: `${out}/ops-1440-${theme}-usuario.png`,
      });

      await page.setViewportSize({ width: 1024, height: 900 });
      for (const state of ["reposo", "foco", "invalido", "deshabilitado"]) {
        await open(page, "/odcs/new");
        for (const [name, selector] of Object.entries(CONTROLS)) {
          const control = page.locator(selector).first();
          if (state === "foco") await control.focus();
          else
            await control.evaluate((element, value) => {
              if (value === "invalido")
                element.setAttribute("aria-invalid", "true");
              else
                element.toggleAttribute("disabled", value === "deshabilitado");
            }, state);
          await page.waitForTimeout(350);
          result.controls.push({
            theme,
            state,
            name,
            ...(await control.evaluate(measure)),
          });
          if (state === "foco") {
            await control.scrollIntoViewIfNeeded();
            const box = await control.boundingBox();
            await page.screenshot({
              caret: "initial",
              path: `${out}/control-${theme}-foco-${name}.png`,
              clip: {
                x: box.x - 24,
                y: box.y - 40,
                width: Math.min(box.width + 48, 1000 - box.x),
                height: box.height + 64,
              },
            });
          }
        }
        if (state !== "foco")
          await page.screenshot({
            caret: "initial",
            path: `${out}/controles-${theme}-${state}.png`,
            fullPage: true,
          });
      }
    }
    await context.close();
  }
  await browser.close();
  writeFileSync(
    `${out}/r16-result.json`,
    JSON.stringify(result, null, 2) + "\n",
  );
})();
