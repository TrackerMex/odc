---
feature: "redesign-theme-tokens"
status: draft        # draft | approved
tags: [harness, spec, frontend, design-system, tokens, dark-mode, redesign]
---

# Diseño — [[redesign-theme-tokens]]

> Ver [[requirements]] para los requisitos que este diseño implementa y
> [[../../docs/architecture|architecture]] para las reglas de capas del proyecto.

Capa afectada: solo presentación (CSS de tema del frontend). No hay dominio,
aplicación ni infraestructura implicados.

## Decisiones técnicas

- **Una sola fuente de verdad: los bloques `:root` y `.dark` de `styles.css`**
  (R1–R4, R13). El rediseño se aplica cambiando los valores de los tokens
  semánticos existentes. No se crea un archivo `redesign.css`, un prefijo
  `--rd-*` ni un tema paralelo. Así los componentes que ya consumen
  `bg-background`, `text-foreground`, `bg-status-*-surface`, `bg-sidebar`, etc.
  heredan el rediseño sin tocar su código, y las features 47–49 solo
  reestilan la composición.

- **Mapeo de la paleta del rediseño a roles existentes** (R1). En el rediseño la
  tinta `#141414` hace a la vez de primario, foco y texto, por eso
  `--primary`, `--ring`, `--sidebar-primary` y `--sidebar-ring` toman la tinta y
  se conserva el invariante de la 24 (`--ring` = `--primary`). El fondo de página
  `#F6F6F5` va a `--background`, `--secondary`, `--muted` y `--sidebar`; las
  tarjetas blancas a `--card` y `--popover`; el borde `#ECECE9` a `--border` y
  `--sidebar-border`; y el hover `#E9E9E6` a `--accent` y `--sidebar-accent`.
  El borde de control `#E6E6E3` **no** se adopta tal cual: ver la decisión
  sobre `--input` más abajo.

- **Roles nuevos mínimos** (R3). El rediseño introduce dos superficies sin
  equivalente semántico:
  - El lienzo exterior `#E6E6E4`, que va a `--canvas`.
  - El bloque oscuro de KPIs y franjas, que va a `--inverse` con sus
    acompañantes `-foreground`, `-muted-foreground`, `-tile`, `-border`,
    `-positive` y `-negative`.

  Se declaran ahora, aunque se usan en 47–49, para que esas features no escriban
  hex crudos (checklist de `MASTER.md` §10). Se exponen en `@theme inline` igual
  que los existentes.

- **Superficie inversa también en oscuro** (R3, R4). En dark, el bloque inverso
  no puede ser "más oscuro que la tarjeta", porque se perdería. Se define como
  una superficie **elevada** (`L 0.268` frente a `L 0.226` de `--card`) y lleva
  `--inverse-border` como límite visible. En `forced-colors` las sombras
  desaparecen, así que el límite no puede depender de `--shadow-block` (ver
  guías).

- **Modo oscuro de estados por regla, no por valores sueltos** (R4b, R5). Texto
  a `L 0.82` y superficie a `L 0.29`, con el hue del texto claro. Así:
  - el contraste queda en 7.9–8.3:1 en los 8 pares;
  - el invariante de hue de la 24 (verde de `done` y `accent-action`) se
    cumple por construcción;
  - el test puede verificar `.dark` sin literales, que es lo que exige la R8 de
    la 24.

  El chroma del texto se recorta al máximo del gamut sRGB. El de la superficie
  se fija en 0.05: suficiente para distinguir el hue y bajo el techo.

- **Neutros cálidos en dark** (R4, R7). El rediseño usa grises ligeramente
  cálidos (hue ≈106.5). Los neutros oscuros conservan ese hue con `s ≤ 0.02`,
  para que no se lean como azul ni como verde frente a la paleta clara.

- **`--destructive` = texto de "Rechazada"** (R1, D4). Se usa el mismo rojo
  `#AE231B`, que el rediseño fija como rojo de alerta "sobre claro". Sus pares
  compuestos (`/10`, `/3`) ya cubiertos por tests siguen ≥ 4.5:1. El rojo vivo
  `#D23B2F` del punto de notificación no se tokeniza (D4), porque
  rompe 4.5:1 sobre `--background` y supera el techo de saturación.

- **`--accent-action` sigue siendo el verde de `done`** (R1, R6, D3). La R7 de la
  24 lo congela. El botón "Nueva orden" del rediseño, en tinta, se resuelve en
  47–49 con la variante `default` (`bg-primary`), que ya es tinta.

- **`color-scheme` en CSS** (R8a). `themeInitScript` ya pone
  `style.colorScheme` inline. Declararlo también en `:root` y `.dark` hace que
  los controles nativos, el autofill y las barras de scroll sigan al tema aunque
  falle el script o cambie la clase después.

- **`--input` ≥ 3:1 siempre** (R5, D6). El `#E6E6E3` del rediseño da 1.25:1
  sobre blanco, y WCAG 1.4.11 pide 3:1 para el límite que identifica un control.
  Se conserva el gris cálido del rediseño (hue ≈106.5, `s ≤ 0.02`) y solo se baja
  la lightness: `#8A8A87` en claro (3.46:1 sobre `--card`, 3.20:1 sobre
  `--background`/`--muted`) y `#767674` en oscuro (3.75, 4.12 y 3.41:1). En claro
  es el valor más claro de la serie que deja margen sobre 3:1 en `--muted`. Los
  separadores `--border` y `--sidebar-border` siguen siendo decorativos: no
  delimitan controles, por eso conservan el valor del rediseño.

- **`prefers-contrast: more` como mejora adicional** (R8b). Bajo esa preferencia,
  `--border` y `--sidebar-border` toman el valor de `--input` de su tema, así
  también los separadores llegan a ≥ 3:1. `--input` no se redeclara porque ya
  cumple siempre.

  El bloque se escribe **después** de `:root` y `.dark`, porque el parser
  `ruleBody()` del test toma la primera aparición de `:root {` y de `.dark {`.
  Dentro del `@media` los selectores deben ir con formato que no colisione, por
  ejemplo `:root:not(.dark) {` o `:root{`; la elección queda al implementer,
  siempre que el parser existente siga leyendo los bloques principales.

- **Radios: solo añadir, no cambiar** (R9, D2). Cambiar `--radius`,
  `--radius-card` o `--radius-badge` redondearía de golpe todas las primitivas
  actuales antes de que las features 47–49 reestilen cada pantalla, y
  contradiría `MASTER.md` §4 sin la composición nueva que lo justifica. Por eso
  esta feature solo declara `--radius-container` (24px) y `--radius-tile` (14px)
  en `@theme inline`. Los radios existentes, la R6 de la 23 y `MASTER.md` §4
  quedan intactos; los cambian 47–49. No se crean alias con los valores del
  rediseño para card o badge (por ejemplo `--radius-panel`), porque serían un
  segundo nombre para el mismo concepto.

- **Sombras con variante oscura** (R10). Los valores del rediseño viven en
  `--elevation-block` y `--elevation-mark`, redeclarados en `.dark` con más
  opacidad: en fondo oscuro una sombra al 12% es invisible. `@theme inline`
  expone `--shadow-block` y `--shadow-mark` por `var()` para que la utilidad
  reaccione al cambio de tema, el mismo patrón que ya usan los colores.

- **Tipografía** (R11). Escala en `rem` con `line-height` sin unidad, para que
  respete el zoom de texto del usuario. Se usan las sub-propiedades
  `--text-*--line-height`, `--letter-spacing` y `--font-weight` de Tailwind v4,
  de modo que cada `text-<rol>` aplica tamaño, interlineado, tracking y peso a la
  vez.

  Las cifras tabulares ya tienen token: la utilidad nativa `tabular-nums`, usada
  ya en los componentes. Un alias crearía una segunda forma de hacer lo mismo.
  `--font-sans` no cambia: Inter Variable ya está cargada por
  `@fontsource-variable/inter`.

- **Verificación de `.dark` por invariantes** (R4, R6). La R8 de la 24 prohíbe
  literales oklch en el test que no sean valores actuales de `:root`. Por eso
  los valores oscuros se fijan en la spec y los audita el reviewer contra la
  tabla normativa. Los tests comprueban orden de lightness, bandas de L de
  estados, igualdad de hue, contraste, gamut, saturación y alias.

## Archivos afectados

- `frontend/src/styles.css` — presentación. Cambia:
  - valores de `:root` y `.dark`;
  - roles `--canvas` e `--inverse-*`;
  - `--elevation-*`;
  - `color-scheme`;
  - bloque `@media (prefers-contrast: more)`;
  - en `@theme inline`: `--color-canvas`, `--color-inverse*`,
    `--radius-container`, `--radius-tile`,
    `--shadow-block` y `--shadow-mark`, y la escala `--text-*`.
- `frontend/src/styles.tokens.test.ts` — tests. Hay que:
  - sustituir los literales de los describe "R2" y "R4" de la 23 (el "R6" no
    se toca);
  - añadir los tests de R3–R5, R7–R12 y R14.

  No cambian las aserciones de la 24 (R6).
- `design-system/odc/MASTER.md` y `/DESIGN.md` — documentación del sistema de
  diseño (R12a/b): §1, §2, §9 y una subsección nueva de tokens del rediseño; §4
  no cambia.
- `specs/ui-design-tokens/requirements.md` y
  `specs/ui-dark-mode-chroma/requirements.md` — solo una fila de enmienda en cada
  una (R12c).
- `progress/verify_redesign-theme-tokens.md` — verificación en navegador (R14).
- `specs/redesign-theme-tokens/traceability.md` — trazabilidad.

No cambian `frontend/src/components/**` (incluidos `odc-status-badge.tsx` y
`ui/sidebar.tsx`), `frontend/src/routes/**`, `frontend/src/lib/**`,
`frontend/package.json` ni `backend/**`.

## Guías modern-web-guidance aplicadas

Las guías se leyeron directamente de `.claude/skills/modern-web-guidance/guides/`,
sin ejecutar el CLI. Se asume Baseline Widely available; lo que no lo es se
descarta o se sustituye por el fallback de la guía.

| Guía | Recomendación | Decisión que motivó |
|---|---|---|
| `.claude/skills/modern-web-guidance/guides/visual-design/dark-mode.md` | Declarar `color-scheme` (Widely available) para que el UA adapte controles y scrollbars. `light-dark()` es Newly available. El meta `color-scheme` evita el flash. | R8a: `color-scheme` en `:root` y `.dark`. Se mantienen los bloques de clase en vez de `light-dark()`. El meta queda fuera de alcance (D5) porque exige tocar `__root.tsx`. |
| `.claude/skills/modern-web-guidance/guides/visual-design/color.md` | 4.5:1 para texto, 3:1 para límites de componentes UI y foco. Mezclar neutros con `color-mix(in oklab)` y no `in oklch`, para evitar derivas de hue. | R5 (4.5:1 por par; 3:1 de `--ring` y de `--input` sobre todas sus superficies, siempre, D6). `--input` oscurecido respecto al `#E6E6E3` del rediseño, conservando su hue. Los compuestos `/10` y `/3` se siguen verificando en sRGB. |
| `.claude/skills/modern-web-guidance/guides/visual-design/contrast-color.md` | `contrast-color()` es Newly available (2026); el fallback es fijar pares explícitos de primer plano y fondo. | Cada superficie lleva su `-foreground` explícito (`--inverse-foreground`, `--status-*` sobre `-surface`). Se descarta `contrast-color()`. |
| `.claude/skills/modern-web-guidance/guides/css/design-token-reactivity.md` | Custom properties semánticas como única fuente, redeclaradas por contexto, y utilidades que leen `var()` para reaccionar al cambio. Las container style queries no son Widely available. | Sin segunda fuente de verdad (R3, R13). `@theme inline` con `var()` para colores, sombras y radios. `--elevation-*` redeclaradas en `.dark` (R10). Se descartan las style queries. |
| `.claude/skills/modern-web-guidance/guides/ui-atoms/component-specific-light-dark-theme.md` | Una región puede fijar su propio esquema con `color-scheme` local y tokens locales. | El bloque inverso se modela como **roles** (`--inverse-*`) con valores para ambos temas (R3, R4), y no como un `.dark` anidado que cambiaría todos los tokens dentro del bloque. Aplicar `color-scheme: dark` local al bloque queda para 48–49. |
| `.claude/skills/modern-web-guidance/guides/visual-design/browser-ui-theming.md` | `theme-color` y `color-scheme` en el `<head>` para la UI del navegador. | Fuera de alcance (D5): tocaría `__root.tsx`. Se registra para la feature de shell (47). |
| `.claude/skills/modern-web-guidance/guides/visual-design/typography.md` | Tamaños en `rem`, `line-height` sin unidad, escala con pocos pasos y tracking negativo solo en tamaños grandes. | Escala de 6 pasos en `rem`, con `line-height` sin unidad. Tracking `-0.02em` solo en `kpi`/`display`, `-0.01em` en `title` y `+0.06em` solo en la etiqueta en mayúsculas (R11). |
| `.claude/skills/modern-web-guidance/guides/visual-design/improve-text-layout-and-legibility.md` | `text-wrap: balance` en encabezados y `pretty` en párrafos. Cifras tabulares (`font-variant-numeric`) en columnas numéricas. | `tabular-nums` nativo como único mecanismo de cifras tabulares (R11), documentado en `MASTER.md` §2. `text-wrap` se deja a 47–49 porque se aplica por componente. |
| `.claude/skills/modern-web-guidance/guides/visual-design/visually-stable-font-fallbacks.md` | Fallbacks con métricas parecidas para evitar CLS. `font-size-adjust` es Newly available. | Se conserva la pila actual (`'Inter Variable'`, `ui-sans-serif`, `system-ui`…). No se introduce `font-size-adjust`. Inter ya se autoaloja. |
| `.claude/skills/modern-web-guidance/guides/accessibility/accessibility.md` | Foco con `:focus-visible`, contorno ≥ 3:1 contra el fondo adyacente y contorno visible en `forced-colors`. No confiar en `box-shadow` para límites. | `--ring` = tinta, 17:1 y 15:1 (R5). El bloque inverso lleva `--inverse-border` y no depende de la sombra (R3, R10). Los anillos de foco actuales de las primitivas no cambian. |
| `.claude/skills/modern-web-guidance/guides/ui-behaviors/motion.md` | Respetar `prefers-reduced-motion` y no animar propiedades de layout. | La feature no añade animaciones ni transiciones. La transición de color del cambio de tema existente no cambia. Sin requisito nuevo. |
| `.claude/skills/modern-web-guidance/guides/visual-design/adapt-scrollbar-to-contrast-preferences.md` | Reforzar límites y colores bajo `@media (prefers-contrast: more)`. | R8b: `--border` y `--sidebar-border` toman el valor de `--input` (≥ 3:1) bajo esa preferencia, en ambos temas. `--input` ya cumple sin ella. |

## Alternativas descartadas

- **`light-dark()` en lugar de bloques `:root` / `.dark`.** Es Newly available,
  exige `color-scheme` en cada contexto y rompería el parser de bloques de
  `styles.tokens.test.ts` del que dependen las features 23 y 24.
- **`contrast-color()` y la sintaxis de color relativo** (`oklch(from …)`) para
  derivar los pares de estado en dark. No son Widely available y harían que los
  valores no fueran auditables como literales en la spec.
- **Container style queries** para tematizar el bloque inverso. No son Widely
  available; los roles `--inverse-*` resuelven lo mismo con custom properties
  simples.
- **Juego de tokens paralelo** (`--rd-*`, `redesign.css`). Crearía una segunda
  fuente de verdad, contra el primer criterio de aceptación.
- **Alias `--font-numeric` o utilidad `.tabular`.** Duplica la utilidad nativa
  `tabular-nums` que ya usan los componentes.
- **Bordes con alfa en dark** (`oklch(1 0 0 / 10%)`, como hace shadcn). Los
  compuestos con alfa no se pueden auditar por contraste ni por gamut con el
  parser actual. Se usan neutros opacos.
- **Mantener navy y solo añadir tokens.** Contradice la dirección monocroma del
  rediseño y el primer criterio de aceptación.
- **Re-saturar los estados en dark hasta igualar los de claro.** El gamut sRGB a
  `L 0.82` no lo admite en `budget`, `approved` y `rejected` (es la misma razón
  que la 24 dejó fuera de su alcance). Se recorta al máximo del gamut.
- **`#D23B2F` como `--destructive`.** Da 4.41:1 sobre `--background` y
  `s = 0.33` (decisión D4).
- **Mantener `--input` en `#E6E6E3` y reforzarlo solo bajo
  `prefers-contrast: more`.** Los controles quedarían por debajo de 3:1 para
  quien no activa esa preferencia (decisión D6).
- **Cambiar ya `--radius`, `--radius-card` y `--radius-badge`.** Redondea todas
  las primitivas antes de 47–49 (decisión D2).
