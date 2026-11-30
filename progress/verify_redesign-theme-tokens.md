# Verificación en navegador — redesign-theme-tokens (feature 46)

> Gate de R14. Este archivo **no lo rellena el implementer**: sus valores se copian
> en vivo de un navegador real con la app corriendo y el conmutador de tema de
> `lib/theme.tsx`, y el veredicto lo firma un humano. El implementer solo deja el
> esqueleto para que el test de existencia esté verde y las secciones no se
> inventen (precedente: `progress/verify_ui-dark-mode-chroma.md`).
>
> Si este archivo queda con secciones PENDIENTE o su veredicto es negativo, el
> reviewer **no** aprueba el cierre aunque `pnpm test` y `pnpm build` estén en
> verde. Los tests de la feature verifican valores e **invariantes** (orden de
> lightness, contraste calculado, `s ≤ 0.02`); ninguno ve la pantalla.
>
> Cómo levantar el entorno: `docker compose up -d db backend` y
> `cd frontend && pnpm vite dev --port 3005` (backend en el puerto 3001).

**Estado: PENDIENTE.** Motivo exacto, sesión del implementer del 2026-11-30:

- El daemon de Docker responde (29.9.3), pero el stack de ODC no estaba levantado:
  no había contenedores ni proyecto compose activos ni imágenes de ODC construidas.
  Levantarlo exigía descargar `postgres:16-alpine` y construir las imágenes de
  backend y frontend, algo que el brief no autorizaba. Por eso no se arrancó.
- Aun con el stack arriba, la sección 4 exige la firma de un humano. Esta sesión
  de subagente no tiene a un humano en el bucle.
- La superficie inversa (`bg-inverse`, `--inverse-*`) **todavía no tiene
  consumidor** en la app: los componentes la adoptan en las features 47–49. La
  sección 3 tiene que verificarse con un elemento de prueba creado desde las
  DevTools (ver abajo), no navegando a una pantalla.

Valores implementados a verificar (de `frontend/src/styles.css`; la tabla
normativa completa está en `specs/redesign-theme-tokens/requirements.md`):

- La paleta es monocroma cálida. `--primary`, `--ring`, `--sidebar-primary` y
  `--sidebar-ring` valen `oklch(0.1913 0 0)` en claro y `oklch(0.9606 0.0027 106.45)`
  en oscuro.
- `color-scheme: light` en `:root` y `color-scheme: dark` en `.dark`. Con
  `prefers-contrast: more`, `--border` y `--sidebar-border` toman el valor de
  `--input`.
- Las 8 badges conservan clases y nombres de token y cambian de valor. En oscuro
  el texto va a `L = 0.82` y la superficie a `L = 0.29`.

## 1. getComputedStyle en los dos temas

PENDIENTE: copiar en vivo, no deducir del código. Usar
`getComputedStyle(document.documentElement).getPropertyValue(...)` después de
conmutar el tema con `ThemeToggle`, sin tocar la clase a mano. Poner un renglón
por token y tema.

| Token | Tema | `getComputedStyle` |
|---|---|---|
| `--canvas` | light | pendiente |
| `--canvas` | dark | pendiente |
| `--background` | light | pendiente |
| `--background` | dark | pendiente |
| `--card` | light | pendiente |
| `--card` | dark | pendiente |
| `--primary` | light | pendiente |
| `--primary` | dark | pendiente |
| `--ring` | light | pendiente |
| `--ring` | dark | pendiente |
| `--input` | light | pendiente |
| `--input` | dark | pendiente |
| `--accent-action` | light | pendiente |
| `--accent-action` | dark | pendiente |
| `--destructive` | light | pendiente |
| `--destructive` | dark | pendiente |
| `--inverse` | light | pendiente |
| `--inverse` | dark | pendiente |
| `color-scheme` (`getComputedStyle(document.documentElement).colorScheme`) | light | pendiente |
| `color-scheme` (`getComputedStyle(document.documentElement).colorScheme`) | dark | pendiente |

## 2. Las 8 badges de estado en claro y oscuro

PENDIENTE: hacer una captura del listado o el dashboard con las 8 badges
(`draft`, `pending`, `budget`, `approved`, `paid`, `evidence`, `done`,
`rejected`) en tema claro y en tema oscuro, e indicar el nombre de cada archivo
de captura.

Hay que confirmar tres cosas:
- cada badge es legible;
- los 8 estados se distinguen entre sí, y no solo por el hue, porque la etiqueta
  textual sigue presente;
- en oscuro ninguna superficie se confunde con `--card`.

Veredicto por tema: pendiente.

## 3. Superficie inversa y deltas en claro y oscuro

PENDIENTE: como aún no hay consumidor en la app, se crea un elemento de prueba
desde las DevTools en cualquier pantalla autenticada, por ejemplo:

```js
const probe = document.createElement('div')
probe.className =
  'bg-inverse text-inverse-foreground border border-inverse-border rounded-tile shadow-block p-4 m-4'
probe.innerHTML =
  '<p class="text-inverse-muted-foreground text-label uppercase">Total del mes</p>' +
  '<p class="text-kpi tabular-nums">$128,450.00</p>' +
  '<div class="bg-inverse-tile rounded-tile p-2 mt-2">' +
  '<span class="text-inverse-positive tabular-nums">+12.4%</span> · ' +
  '<span class="text-inverse-negative tabular-nums">−3.1%</span></div>'
document.querySelector('main')?.prepend(probe)
```

Las clases solo existen en el CSS compilado si algún archivo de `src/` las usa.
Si Tailwind no generó alguna, el probe debe usar
`style="background: var(--inverse)"`, etc., y anotarlo aquí.

Hay que capturar el probe en claro y en oscuro y confirmar tres cosas:
- en oscuro el bloque queda **por encima** de la tarjeta y se distingue por
  `--inverse-border`;
- los deltas positivo y negativo se leen sobre `--inverse` y sobre
  `--inverse-tile`;
- la sombra `shadow-block` no es la única frontera del bloque.

Veredicto: pendiente.

## 4. Veredicto humano

PENDIENTE: una línea afirmativa o negativa, con fecha y firma.
