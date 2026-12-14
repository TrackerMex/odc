// R14 browser verification for redesign-theme-tokens (feature 46).
// Drives the installed Google Chrome through Playwright against the local dev app.
// Usage: node r14-verify.cjs <repoRoot> <outDir> <resultJson>
const { createRequire } = require('node:module');
const fs = require('node:fs');
const path = require('node:path');

const [ROOT, OUT, RESULT] = process.argv.slice(2);
const req = createRequire(path.join(ROOT, 'frontend', 'package.json'));
const { chromium } = req('@playwright/test');

const envText = fs.readFileSync(path.join(ROOT, '.env'), 'utf8');
const env = Object.fromEntries(
  envText.split('\n').filter((l) => /^[A-Z_]+=/.test(l)).map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1)]),
);
const PASSWORD = env.SEED_PASSWORD;
if (!PASSWORD) throw new Error('SEED_PASSWORD missing in .env');
const BASE = 'http://localhost:3000';
const TOKENS = ['--canvas', '--background', '--card', '--primary', '--ring', '--input', '--accent-action', '--destructive', '--inverse'];

// Probe from progress/verify_redesign-theme-tokens.md section 3. Each class maps
// to the inline fallback the record allows when Tailwind did not generate it.
const PROBE_CLASSES = {
  'bg-inverse': 'background-color: var(--inverse)',
  'text-inverse-foreground': 'color: var(--inverse-foreground)',
  'border-inverse-border': 'border-color: var(--inverse-border)',
  'rounded-tile': 'border-radius: var(--radius-tile, 0.875rem)',
  'shadow-block': 'box-shadow: var(--elevation-block)',
  'text-inverse-muted-foreground': 'color: var(--inverse-muted-foreground)',
  'text-label': 'font-size: var(--text-label, 0.6875rem); line-height: 1.3; letter-spacing: 0.06em; font-weight: 500',
  'text-kpi': 'font-size: var(--text-kpi, 2rem); line-height: 1.1; letter-spacing: -0.02em; font-weight: 600',
  'bg-inverse-tile': 'background-color: var(--inverse-tile)',
  'text-inverse-positive': 'color: var(--inverse-positive)',
  'text-inverse-negative': 'color: var(--inverse-negative)',
};

async function setTheme(page, theme) {
  const isDark = await page.evaluate(() => document.documentElement.classList.contains('dark'));
  if ((theme === 'dark') !== isDark) {
    const label = theme === 'dark' ? 'Cambiar a modo oscuro' : 'Cambiar a modo claro';
    await page.getByRole('button', { name: label }).first().click();
    await page.waitForFunction((t) => document.documentElement.classList.contains('dark') === (t === 'dark'), theme);
  }
  await page.waitForTimeout(400);
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
    colorScheme: 'light',
    locale: 'es-MX',
    timezoneId: 'America/Mexico_City',
  });
  const page = await context.newPage();
  const consoleErrors = [];
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text().slice(0, 300)); });

  // Log in through the API so the httpOnly session cookie lands in this browser
  // context (submitting the form before hydration falls back to a native GET).
  const login = await context.request.post(`${BASE}/api/auth/login`, { data: { email: 'dg@odc.local', password: PASSWORD } });
  if (!login.ok()) throw new Error(`login HTTP ${login.status()}`);
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
  const list = page.getByRole('list', { name: 'Distribución de órdenes por estado' });
  await list.waitFor({ timeout: 20000 });

  // Hide the dev-only TanStack devtools trigger so it does not cover the captures.
  const hiddenOverlays = await page.evaluate(() => {
    const hidden = [];
    for (const el of document.querySelectorAll('body *')) {
      const cs = getComputedStyle(el);
      if (cs.position !== 'fixed') continue;
      const sig = `${el.tagName} ${el.id} ${el.className && el.className.baseVal === undefined ? el.className : ''} ${el.outerHTML.slice(0, 300)}`;
      if (/devtools|tanstack/i.test(sig)) { el.style.setProperty('display', 'none', 'important'); hidden.push(sig.slice(0, 120)); }
    }
    return hidden;
  });

  const result = { hiddenOverlays, chrome: browser.version(), url: page.url(), viewport: '1440x900', user: 'dg@odc.local (DIRECTOR_GENERAL)', startedAt: new Date().toISOString(), themes: {}, consoleErrors };

  for (const theme of ['light', 'dark']) {
    await setTheme(page, theme);
    await page.evaluate(() => document.getElementById('r14-probe')?.remove());

    const measured = await page.evaluate(({ TOKENS, PROBE_CLASSES }) => {
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 1;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      const toRgba = (c) => { ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = '#000'; ctx.fillStyle = c; ctx.fillRect(0, 0, 1, 1); const d = ctx.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
      const over = (top, bottom) => { const a = top[3]; return [0, 1, 2].map((i) => Math.round(top[i] * a + bottom[i] * (1 - a))).concat(1); };
      const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
      const contrast = (a, b) => { const [l1, l2] = [lum(a), lum(b)].sort((x, y) => y - x); return +((l1 + 0.05) / (l2 + 0.05)).toFixed(2); };
      const hex = ([r, g, b]) => '#' + [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase();
      const effectiveBg = (el) => {
        const chain = [];
        for (let n = el; n && n.nodeType === 1; n = n.parentElement) chain.push(toRgba(getComputedStyle(n).backgroundColor));
        let acc = toRgba(getComputedStyle(document.body).backgroundColor);
        if (acc[3] < 1) acc = [255, 255, 255, 1];
        for (const c of chain.reverse()) acc = c[3] > 0 ? over(c, acc) : acc;
        return acc;
      };
      const rootCs = getComputedStyle(document.documentElement);
      const tokens = {};
      for (const t of TOKENS) { const raw = rootCs.getPropertyValue(t).trim(); tokens[t] = { computed: raw, srgb: hex(toRgba(raw)) }; }

      const listEl = document.querySelector('[aria-label="Distribución de órdenes por estado"]');
      let cardEl = listEl.parentElement;
      while (cardEl && toRgba(getComputedStyle(cardEl).backgroundColor)[3] === 0) cardEl = cardEl.parentElement;
      const cardBg = effectiveBg(cardEl);
      const badges = [...listEl.querySelectorAll(':scope > li')].map((li) => {
        const badge = li.firstElementChild;
        const bg = effectiveBg(badge);
        const fg = over(toRgba(getComputedStyle(badge).color), bg);
        return { label: badge.textContent.trim(), className: badge.className.split(' ').filter((c) => /status/.test(c)).join(' '), text: hex(fg), surface: hex(bg), textContrast: contrast(fg, bg), surfaceVsCard: contrast(bg, cardBg), surfaceLum: +lum(bg).toFixed(4) };
      });
      // Which probe classes did Tailwind compile? Walk the CSSOM, layers included.
      const selectors = new Set();
      const walk = (rules) => { for (const rule of rules) { if (rule.selectorText) rule.selectorText.split(',').forEach((s) => selectors.add(s.trim())); if (rule.cssRules) walk(rule.cssRules); } };
      for (const sheet of document.styleSheets) { try { walk(sheet.cssRules); } catch {} }
      const generated = {};
      for (const cls of Object.keys(PROBE_CLASSES)) generated[cls] = selectors.has('.' + cls);

      const probe = document.createElement('div');
      probe.id = 'r14-probe';
      probe.className = 'bg-inverse text-inverse-foreground border border-inverse-border rounded-tile shadow-block p-4 m-4';
      probe.innerHTML =
        '<p class="text-inverse-muted-foreground text-label uppercase">Total del mes</p>' +
        '<p class="text-kpi tabular-nums">$128,450.00</p>' +
        '<div class="bg-inverse-tile rounded-tile p-2 mt-2">' +
        '<span class="text-inverse-positive tabular-nums">+12.4%</span> · ' +
        '<span class="text-inverse-negative tabular-nums">−3.1%</span></div>';
      const main = document.querySelector('main');
      main.prepend(probe);
      const inlineFallbacks = [];
      for (const [cls, style] of Object.entries(PROBE_CLASSES)) {
        if (generated[cls]) continue;
        for (const el of [probe, ...probe.querySelectorAll('*')]) if (el.classList.contains(cls)) { el.style.cssText += ';' + style; inlineFallbacks.push(cls); }
      }
      const tile = probe.querySelector('.bg-inverse-tile');
      const pos = probe.querySelector('.text-inverse-positive');
      const neg = probe.querySelector('.text-inverse-negative');
      const muted = probe.querySelector('.text-inverse-muted-foreground');
      const pcs = getComputedStyle(probe);
      const inv = effectiveBg(probe), tileBg = effectiveBg(tile);
      const fgOf = (el, bg) => over(toRgba(getComputedStyle(el).color), bg);
      const pr = probe.getBoundingClientRect();
      // Measure the card after the probe is in place: the probe pushes the layout down.
      const r = cardEl.getBoundingClientRect();
      const cardBox = { x: r.x + window.scrollX, y: r.y + window.scrollY, width: r.width, height: r.height };
      const probeData = {
        generated, inlineFallbacks: [...new Set(inlineFallbacks)],
        inverse: hex(inv), inverseTile: hex(tileBg), card: hex(cardBg), pageBehindProbe: hex(effectiveBg(main)),
        borderColor: hex(toRgba(pcs.borderTopColor)), borderWidth: pcs.borderTopWidth, borderRadius: pcs.borderTopLeftRadius, boxShadow: pcs.boxShadow,
        lum: { inverse: +lum(inv).toFixed(4), card: +lum(cardBg).toFixed(4), tile: +lum(tileBg).toFixed(4), border: +lum(toRgba(pcs.borderTopColor)).toFixed(4) },
        contrast: {
          foregroundOnInverse: contrast(fgOf(probe, inv), inv),
          mutedOnInverse: contrast(fgOf(muted, inv), inv),
          positiveOnInverse: contrast(toRgba(getComputedStyle(pos).color), inv),
          negativeOnInverse: contrast(toRgba(getComputedStyle(neg).color), inv),
          positiveOnTile: contrast(toRgba(getComputedStyle(pos).color), tileBg),
          negativeOnTile: contrast(toRgba(getComputedStyle(neg).color), tileBg),
          borderVsInverse: contrast(toRgba(pcs.borderTopColor), inv),
          borderVsPage: contrast(toRgba(pcs.borderTopColor), effectiveBg(main)),
          inverseVsCard: contrast(inv, cardBg),
        },
        fontSizes: { label: getComputedStyle(muted).fontSize, kpi: getComputedStyle(probe.querySelector('.text-kpi')).fontSize },
        box: { x: pr.x + window.scrollX, y: pr.y + window.scrollY, width: pr.width, height: pr.height },
      };
      return { colorScheme: rootCs.colorScheme, htmlClass: document.documentElement.className, storedTheme: localStorage.getItem('odc-theme'), tokens, badges, cardBg: hex(cardBg), cardBox, probe: probeData };
    }, { TOKENS, PROBE_CLASSES });

    const files = {
      dashboard: `r14-${theme}-dashboard.png`,
      badges: `r14-${theme}-badges.png`,
      probe: `r14-${theme}-probe.png`,
    };
    await page.screenshot({ path: path.join(OUT, files.dashboard), fullPage: true });
    const pad = 16;
    const c = measured.cardBox;
    await page.screenshot({ path: path.join(OUT, files.badges), fullPage: true, clip: { x: Math.max(0, c.x - pad), y: Math.max(0, c.y - pad), width: c.width + pad * 2, height: c.height + pad * 2 } });
    const p = measured.probe.box;
    // Probe plus the strip below it, so the block is seen against the page and the next card.
    await page.screenshot({ path: path.join(OUT, files.probe), fullPage: true, clip: { x: Math.max(0, p.x - 32), y: Math.max(0, p.y - 32), width: Math.min(1440, p.width + 64), height: p.height + 220 } });
    measured.files = files;
    result.themes[theme] = measured;
    await page.evaluate(() => document.getElementById('r14-probe')?.remove());
  }

  result.finishedAt = new Date().toISOString();
  fs.writeFileSync(RESULT, JSON.stringify(result, null, 2));
  await browser.close();
  console.log('OK', RESULT);
})().catch((e) => { console.error('FALLO:', e.stack || e.message); process.exit(1); });
