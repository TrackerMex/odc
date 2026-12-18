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
> Cómo levantar el entorno (flujo de la feature 41): `docker compose up -d db`,
> `node scripts/dependencies.cjs start backend` y
> `node scripts/dependencies.cjs start frontend`, con Node 24 y Corepack.

**Estado: secciones 1–3 completadas en vivo el 2026-12-13. Sección 4 firmada
el 2026-12-18 con veredicto AFIRMATIVO.**

## Sesión de verificación

La sesión la dirigió el leader (Claude Code, rol `leader`), no el implementer.
El esqueleto del 2026-11-30 quedó en PENDIENTE porque el stack no estaba
levantado. Esa causa ya no aplica.

| Campo | Valor |
|---|---|
| Fecha | 2026-12-14, de 04:36:49 a 04:36:50 UTC (2026-12-13, 22:36 hora local, CST) |
| Código | rama `feat/odc-redesign` en `6cc998e`, fusión de `origin/main` sobre la implementación de la 46 |
| Entorno | Postgres 16 en Docker; backend Nest y frontend Vite en el host con Node 24.24.0 y pnpm 10.34.6. `init.sh` en verde antes de la sesión: 954 tests de backend y 878 de frontend, build y lint |
| Navegador | Google Chrome 159.0.8154.58, instalado en el equipo, dirigido por Playwright 1.62.0 (`channel: 'chrome'`, headless) |
| Vista | `http://localhost:3000/?month=2026-12&page=1`, Resumen ejecutivo, viewport 1440×900 y DPR 1 |
| Usuario | `dg@odc.local` (DIRECTOR_GENERAL), con sesión iniciada vía `POST /api/auth/login` |
| Conmutación de tema | clic en el botón `ThemeToggle` ("Cambiar a modo oscuro" / "Cambiar a modo claro"), esperando a que `<html>` cambie de clase. La clase no se tocó a mano. Resultado: `html.class` `''`→`'dark'` y `localStorage['odc-theme']` `light`→`dark` |
| Consola | 0 errores durante la sesión |
| Capturas | se ocultó el botón flotante de las DevTools de TanStack, que solo existe en desarrollo, para que no tapara la UI. No se tocó nada más de la página |
| Reproducible | `progress/assets/redesign-theme-tokens/r14-verify.cjs <repo> <dirCapturas> <json>`. Los datos crudos están en `progress/assets/redesign-theme-tokens/r14-result.json` |

## 1. getComputedStyle en los dos temas

Valores leídos con `getComputedStyle(document.documentElement).getPropertyValue(...)`
después de conmutar con `ThemeToggle`. La columna sRGB es el píxel que pinta un
canvas 2D con ese valor; solo es apoyo y no es normativa.

| Token | Tema | `getComputedStyle` | sRGB pintado |
|---|---|---|---|
| `--canvas` | light | `oklch(0.9244 0.0027 106.45)` | `#E6E6E4` |
| `--canvas` | dark | `oklch(0.1496 0 0)` | `#0B0B0B` |
| `--background` | light | `oklch(0.9729 0.0013 106.42)` | `#F6F6F5` |
| `--background` | dark | `oklch(0.1818 0.0020 106.60)` | `#121211` |
| `--card` | light | `oklch(1 0 0)` | `#FFFFFF` |
| `--card` | dark | `oklch(0.2261 0.0019 106.55)` | `#1C1C1B` |
| `--primary` | light | `oklch(0.1913 0 0)` | `#141414` |
| `--primary` | dark | `oklch(0.9606 0.0027 106.45)` | `#F2F2F0` |
| `--ring` | light | `oklch(0.1913 0 0)` | `#141414` |
| `--ring` | dark | `oklch(0.9606 0.0027 106.45)` | `#F2F2F0` |
| `--input` | light | `oklch(0.6325 0.0044 106.53)` | `#8A8A87` |
| `--input` | dark | `oklch(0.5652 0.0030 106.50)` | `#767674` |
| `--accent-action` | light | `oklch(0.4526 0.1042 152.37)` | `#1A6638` |
| `--accent-action` | dark | `oklch(0.7800 0.1600 152.37)` | `#58D484` |
| `--destructive` | light | `oklch(0.4894 0.1760 28.84)` | `#AE231B` |
| `--destructive` | dark | `oklch(0.7594 0.1435 26.08)` | `#FF8A80` |
| `--inverse` | light | `oklch(0.2178 0 0)` | `#1A1A1A` |
| `--inverse` | dark | `oklch(0.2682 0.0018 106.52)` | `#262625` |
| `color-scheme` (`getComputedStyle(document.documentElement).colorScheme`) | light | `light` | — |
| `color-scheme` (`getComputedStyle(document.documentElement).colorScheme`) | dark | `dark` | — |

`--primary` y `--ring` coinciden con lo que declara este archivo y con la tabla
normativa de `requirements.md`: `oklch(0.1913 0 0)` en claro y
`oklch(0.9606 0.0027 106.45)` en oscuro. `color-scheme` sigue al tema.

## 2. Las 8 badges de estado en claro y oscuro

Pantalla: Resumen ejecutivo, tarjeta "Estado actual de las ODC creadas en
diciembre de 2026". La base de desarrollo está vacía, pero la distribución
siempre devuelve los 8 estados (`ODC_STATUSES.map` en el repositorio), así que
las 8 badges reales coexisten en pantalla con conteo 0.

Capturas:
- Claro: `progress/assets/redesign-theme-tokens/r14-light-badges.png`; pantalla completa en `r14-light-dashboard.png`.
- Oscuro: `progress/assets/redesign-theme-tokens/r14-dark-badges.png`; pantalla completa en `r14-dark-dashboard.png`.

Medición sobre los colores pintados (texto compuesto sobre la superficie
efectiva de cada badge):

| Badge (clases) | Claro: texto / superficie | Contraste claro | Oscuro: texto / superficie | Contraste oscuro | Oscuro: superficie vs `--card` |
|---|---|---|---|---|---|
| Borrador (`status-draft`) | `#4A4A48` / `#EFEFED` | 7.71 | `#C4C4C1` / `#2B2B29` | 8.12 | 1.20 |
| Pendiente de Administración (`status-pending`) | `#844600` / `#FFF0D9` | 6.55 | `#FAB27A` / `#3E2510` | 7.93 | 1.20 |
| Presupuesto aprobado (`status-budget`) | `#2445A3` / `#E5ECFF` | 7.24 | `#A8C4FF` / `#1F2B44` | 8.07 | 1.21 |
| Lista para comprar (`status-approved`) | `#4A35AE` / `#ECE8FF` | 7.28 | `#BCBDFF` / `#282843` | 8.04 | 1.20 |
| Pago registrado (`status-paid`) | `#13586E` / `#E0F2F6` | 6.87 | `#8FCFE8` / `#06303E` | 8.17 | 1.22 |
| Pendiente de factura (`status-evidence`) | `#933608` / `#FCE9DA` | 6.42 | `#FFAD8F` / `#402217` | 7.97 | 1.19 |
| Completada (`status-done`) | `#1A6638` / `#E1F3E6` | 6.05 | `#8FD8A3` / `#16321F` | 8.29 | 1.23 |
| Rechazada (`status-rejected`) | `#AE231B` / `#FDE6E3` | 5.76 | `#FFAB9F` / `#41211D` | 7.93 | 1.19 |

Los contrastes coinciden con la tabla de la spec y con la auditoría del reviewer
(claro 5.76–7.72, oscuro 7.93–8.25). Las diferencias son de ±0.04, por el
redondeo a 8 bits del canvas.

Comprobaciones en las capturas:
- **Legibilidad:** cada badge se lee en los dos temas. El contraste mínimo es 5.76 en claro y 7.93 en oscuro.
- **Distinción:** los 8 estados se distinguen entre sí. Cada badge conserva su etiqueta textual, así que no dependen solo del hue.
- **Oscuro frente a `--card`:** ninguna superficie se confunde con `--card` (`#1C1C1B`). Las ocho son más claras que la tarjeta (1.19–1.23) y tienen tinte propio, y en la captura se ven como chips separados del fondo de la tarjeta.

Veredicto por tema, de la sesión del leader: **claro: cumple; oscuro: cumple.**
Queda sujeto a la confirmación humana de la sección 4.

## 3. Superficie inversa y deltas en claro y oscuro

Se inyectó el probe tal como está escrito en el esqueleto
(`document.querySelector('main')?.prepend(probe)`).

- **Clases no compiladas:** Tailwind no compiló **ninguna** de las 11 clases del probe. Se comprobó recorriendo el CSSOM, capas incluidas. Las 11 son `bg-inverse`, `text-inverse-foreground`, `border-inverse-border`, `rounded-tile`, `shadow-block`, `text-inverse-muted-foreground`, `text-label`, `text-kpi`, `bg-inverse-tile`, `text-inverse-positive` y `text-inverse-negative`. Coincide con lo previsto: todavía no hay consumidor en `src/`.
- **Alternativa aplicada:** como permite este archivo, cada clase se sustituyó por su estilo en línea con `var(--…)`. Por ejemplo, `background-color: var(--inverse)`, `border-color: var(--inverse-border)`, `border-radius: var(--radius-tile)` (14 px), `box-shadow: var(--elevation-block)`, `font-size: var(--text-label)` (11 px) y `var(--text-kpi)` (32 px).
- **Fondo detrás del bloque:** en este layout `<main>` tiene el fondo de `--card` (medido), así que el bloque se evalúa directamente contra la tarjeta.

Capturas:
- Claro: `progress/assets/redesign-theme-tokens/r14-light-probe.png`.
- Oscuro: `progress/assets/redesign-theme-tokens/r14-dark-probe.png`.

| Medición | Claro | Oscuro |
|---|---|---|
| `--inverse` / `--inverse-tile` / `--card` pintados | `#1A1A1A` / `#242424` / `#FFFFFF` | `#262625` / `#30302E` / `#1C1C1B` |
| Luminancia relativa: inverse / card | 0.0103 / 1 | **0.0193 / 0.0116**: el bloque queda por encima de la tarjeta |
| Borde (`--inverse-border`) | `#333332`, 1 px | `#3D3D3B`, 1 px; 1.57:1 frente a la tarjeta y 1.39:1 frente al bloque |
| Texto principal sobre inverse | 17.40 | 13.51 |
| Texto atenuado sobre inverse | 7.39 | 6.43 |
| Delta positivo sobre inverse / sobre tile | 9.31 / 8.30 | 8.10 / 7.07 |
| Delta negativo sobre inverse / sobre tile | 7.62 / 6.80 | 6.64 / 5.79 |
| `box-shadow` | `rgba(0,0,0,.12) 0 12px 30px` | `rgba(0,0,0,.4) 0 12px 30px` |

Comprobaciones:
- **El bloque queda por encima de la tarjeta en oscuro:** es más claro que la tarjeta y en la captura se distingue además por su borde `--inverse-border`.
- **Los deltas se leen sobre las dos superficies:** positivo y negativo sobre `--inverse` y sobre `--inverse-tile` en ambos temas. El mínimo es 5.79, el negativo sobre tile en oscuro.
- **La sombra no es la única frontera:** el bloque también tiene un borde de 1 px y un salto de lightness respecto a la tarjeta. En claro el salto es total, 17.4:1.

Veredicto de la sesión del leader: **cumple.** Queda sujeto a la confirmación
humana de la sección 4.

## Observación fuera del alcance de R14 (para decidir antes de firmar)

`Input`, `Select`, `Textarea` y el input del sidebar (`components/ui/`) usan
`border-transparent bg-input/50`, es decir, **`--input` como relleno al 50 %**, no
como borde. La spec (D6) oscureció `--input` para que el borde del control
supere 3:1. Tiene dos efectos:

- **Campos más pesados.** El relleno pasó de casi blanco (`--input` era
  `oklch(0.9268 …)` en `main`) a gris medio, unos `#C4C4C3` en claro. En oscuro
  pasó de blanco al 15 % a `#767674` al 50 %. Se ve en `r14-light-dashboard.png`
  (selector de periodo) y en `r14-dark-dashboard.png` (buscador y desplegables).
- **El 3:1 no se alcanza en la práctica.** Como el contorno visible es ese
  relleno al 50 %, su contraste ronda 1.7:1 sobre blanco.

Ningún test ni la auditoría del reviewer lo detectan, porque miden `--input`
puro. Cambiarlo toca componentes, algo que R13 prohíbe en esta feature, o la
tabla aprobada, algo que necesita enmienda. Por eso es una decisión humana:
aceptarlo, registrarlo para la 47–49 o enmendar la spec.

## 4. Veredicto humano

**AFIRMATIVO.** Los 18 tokens coinciden con la spec, las 8 badges de estado se
leen y se distinguen en claro y oscuro, y el bloque inverso se separa de la
tarjeta en los dos temas. Sobre la observación de los campos (`bg-input/50`):
se acepta en esta feature y el arreglo se registra como criterio de aceptación
de la feature 47 (`redesign-layout-shell`) en `feature_list.json`. — Alexis,
2026-12-18.

Revisado sobre las capturas y las mediciones de las secciones 1–3 de este archivo
y sobre la observación anterior. El veredicto se dio en el chat de Claude Code y
lo transcribió el leader.
