# Implementación — redesign-theme-tokens (feature 46)

Rama `feat/odc-redesign`, base `dba99d1`. Sin push. La feature **no** se marcó `done` en
`feature_list.json`. Spec aprobada el 2026-11-30.

## Archivos creados / modificados

| Archivo | Cambio |
|---|---|
| `frontend/src/styles.css` | **`:root`:** la paleta pasa a monocroma cálida, con los valores de R1 y los 16 de estado de R2. **Roles nuevos:** `--canvas` y los 7 `--inverse*`, en los dos temas. **`.dark`:** se define completo (R4). **Esquema y contraste:** `color-scheme` por tema y bloque `@media (prefers-contrast: more)` (R8). **`@theme inline`:** `--color-canvas` y `--color-inverse*`, `--radius-container`/`--radius-tile` (R9), `--elevation-*` y `--shadow-block`/`--shadow-mark` (R10), y la escala `--text-*` (R11). |
| `frontend/src/styles.tokens.test.ts` | **Describes de la 23 enmendados (R1, R2):** "R2" (tabla `MASTER` con 28 literales `:root`) y "R4" (`LIGHT_FOREGROUNDS` más `LIGHT_SURFACES`). **Sección nueva** `feature 46` con los describes R3, R4, R5, R7, R8, R9, R10, R11, R12 y R14. Los describes de la 24 quedan sin modificar. |
| `design-system/odc/MASTER.md` | §1 reescrito: tablas de claro y oscuro, superficie inversa, pares de estado e historial. §2: escala `text-*`, label 11px/500 (D7) y Number-First con `tabular-nums`. §9: la Monochrome Rule sustituye a la Two-Color Rule. §11 nuevo: tokens del rediseño aún sin uso. **§4 sin cambios** (D2, el script lo verifica con un assert). |
| `DESIGN.md` | Sincronizado con MASTER: colores y tipografía del frontmatter, Overview, Colors (Monochrome Rule y bloque inverso), Hierarchy y Number-First, notas de `shadow-*` y `rounded-*` sin uso, botón primario en tinta, mapeo de badges, menciones de navy y Do's/Don'ts. |
| `specs/ui-design-tokens/requirements.md` | Dos filas de enmienda (R2 y R4) con fecha 2026-11-30. R6 no se enmienda. |
| `specs/ui-dark-mode-chroma/requirements.md` | Se crea la tabla "## Enmiendas posteriores a la aprobación" antes de "## Aprobación", con una fila: el suelo del 85% se vuelve trivial para `--primary` acromático y el techo `0.2126` sigue congelado. No se tocan las casillas. |
| `progress/verify_redesign-theme-tokens.md` | **Nuevo.** Esqueleto con las 4 cabeceras de R14 en PENDIENTE y el motivo exacto. |
| `specs/redesign-theme-tokens/traceability.md` | Filas R1–R14 completas. |
| `progress/impl_redesign-theme-tokens.md` | Este informe. |

Commits (`git log dba99d1..HEAD`; cada impl va precedido de su test rojo):

| Requisitos | Test (rojo) | Impl | Traza |
|---|---|---|---|
| R1, R2, R3, R4, R5, R7 | `f42cf5e` | `0e87fc7` | `a11e832` |
| R8 | `c802b5a`, más el fix de test `f02b0c7` | `38de843` | `4b143b7` |
| R9, R10, R11 | `04ff055` | `05d377b` | `4b143b7` |
| R12 | `3dd34a8` | `dc42031` (docs) | `0845774` |
| R14 | `58b7c11` | `73b8a04` (docs) | `0845774` |

## Requisitos cubiertos

| Req | Estado | Evidencia |
|---|---|---|
| R1 | Cubierto | Describe "R2: paleta del MASTER §1 en :root" (28 literales). |
| R2 | Cubierto | Describe "R4" de la 23, con `LIGHT_FOREGROUNDS` y `LIGHT_SURFACES`. |
| R3 | Cubierto | "redesign-theme-tokens R3": los roles están en ambos temas y en `@theme inline`, y ningún otro archivo de `src/` declara tokens de tema. |
| R4 | Cubierto | "redesign-theme-tokens R4": orden de lightness, estados con L 0.82/0.29 y el hue de `:root`, y `--primary`/`--ring`/`--sidebar-*` iguales a `--foreground`. |
| R5 | Cubierto | "redesign-theme-tokens R5": texto ≥ 4.5 y `--ring`/`--input` ≥ 3 en ambos temas. |
| R6 | Cubierto | Describes de la 24 (R1–R11) y "R6" de la 23, sin modificar y en verde. |
| R7 | Cubierto | "redesign-theme-tokens R7": `s ≤ 0.02` en los neutros. |
| R8 | Cubierto | "redesign-theme-tokens R8": `color-scheme` y bloque `prefers-contrast` después de los bloques principales. |
| R9 | Cubierto | "redesign-theme-tokens R9": dos radios nuevos y los existentes conservados. |
| R10 | Cubierto | "redesign-theme-tokens R10": `--elevation-*` en ambos temas y `--shadow-*`. |
| R11 | Cubierto | "redesign-theme-tokens R11": la escala `text-*`, Inter primero y ningún alias de cifras tabulares. |
| R12 | Cubierto | "redesign-theme-tokens R12": 29 hex en MASTER, 4 tokens sin uso y las 2 tablas de enmiendas. La sincronización de `/DESIGN.md` no tiene test y queda para revisión manual. |
| R13 | Cubierto | `git diff --name-only dba99d1..HEAD` no toca `components/`, `routes/`, `lib/`, `backend/`, `package.json` ni lockfiles. El test congelado "ui-dark-mode-chroma R11" sigue verde. `pnpm test` y `pnpm build` en verde. |
| **R14** | **PENDIENTE (no cumplido)** | El acta existe con sus 4 cabeceras (el test está verde), pero todas las secciones están en PENDIENTE. **Motivo exacto:** Docker 29.9.3 responde, pero el stack de ODC no estaba levantado: no había contenedores, ni proyecto compose, ni imágenes de ODC. Arrancarlo exigía descargar `postgres:16-alpine` y construir imágenes, y el brief no lo autorizaba. Además, la sección 4 exige firma humana y esta sesión no tiene humano. La superficie inversa no tiene consumidor todavía; el acta trae un probe de DevTools para la sección 3. |

## Decisiones de diseño

- **Agrupación R1–R5 y R7 en un solo ciclo rojo→verde.**
  - Cambiar solo `:root` rompía la R7 de la 24, que exige el mismo hue de `--accent-action`/`--status-done` en `.dark`.
  - R4(a) necesita los roles de R3.
  - R5 y R7 se escribieron en el mismo commit rojo para que su verde dependiera del impl.
- **`.dark` se verifica por invariantes, no por literales.** La R8 de la 24 prohíbe en el test los literales oklch que no sean de `:root`, también en comentarios.
- **El bloque `prefers-contrast` va después de `.dark`.** Así `ruleBody()` sigue encontrando primero los bloques principales. El test lo afirma.
- **R10:** las sombras de la marca y del bloque inverso viven como `--elevation-*`, redeclaradas en `.dark` y expuestas con `--shadow-*: var(...)` en `@theme inline`. Las sombras de Tailwind de las primitivas no cambian.
- **R11:** la escala usa los sub-tokens nativos de Tailwind v4 (`--text-x--line-height/--letter-spacing/--font-weight`).
  - `styles.css` no menciona `tabular` ni `font-variant-numeric`, ni siquiera en comentarios, porque el test lo prohíbe en todo el archivo.
  - `body` y `meta` no declaran tracking ni peso.
- **R12, ubicación de los tokens sin uso:** van en un **§11 nuevo** al final de MASTER, no dentro de §4 (D2), para no renumerar secciones.
- **R12, Two-Color Rule:** la Monochrome Rule la sustituye. La tabla de conflictos de §9 conserva el historial (filas 1, 4 y 5 actualizadas).
- **Prettier:** se aplicó a `styles.tokens.test.ts`, que estaba formateado en la base, dentro del commit rojo de R12 (solo formato). `styles.css` ya no pasaba `prettier --check` en `dba99d1`, así que no se reformateó para no mezclar ruido.

**Guías modern-web-guidance aplicadas.** Se leyeron en local en `.claude/skills/modern-web-guidance/guides/`, sin ejecutar el CLI npx.

| Guía | Cómo se aplicó |
|---|---|
| `visual-design/dark-mode.md` | `color-scheme` por tema (R8a). Se mantienen los bloques de clase en lugar de `light-dark()`. |
| `visual-design/color.md` | 4.5:1 para texto y 3:1 para límites y foco (R5, D6). |
| `css/design-token-reactivity.md` | Una sola fuente de tokens. `var()` en `@theme inline` y `--elevation-*` redeclaradas por tema. |
| `visual-design/adapt-scrollbar-to-contrast-preferences.md` | Bloque `prefers-contrast: more` (R8b). |
| `visual-design/typography.md` | Tamaños en `rem`, line-height sin unidad y tracking negativo solo en tamaños grandes (R11). |
| `ui-atoms/component-specific-light-dark-theme.md` | El bloque inverso son roles `--inverse-*`, no un `.dark` anidado. |
| `accessibility/accessibility.md` | Foco ≥ 3:1. En `forced-colors` la sombra no es frontera: `--inverse-border`. |
| `visual-design/contrast-color.md` | `contrast-color()` es Newly available y **no se usa**: hay pares `-foreground` explícitos. |
| `visual-design/improve-text-layout-and-legibility.md` | `tabular-nums` nativo. `text-wrap` queda fuera de alcance (47–49). |

## Output de build

`./init.sh` → `✅ Todo verde. Listo para trabajar.` (exit 0):

```
✅ Dependencias instaladas        (pnpm install --frozen-lockfile en backend y frontend)
dist/client/assets/styles-DFH-65pF.css   113.21 kB │ gzip: 19.97 kB
✓ built in 1.78s
✓ built in 942ms
✅ Build exitoso
✅ Lint sin errores               (LINT_CMD = backend)
```

Los lockfiles no cambiaron: `md5sum -c` da OK para `frontend/pnpm-lock.yaml` y `backend/pnpm-lock.yaml`. El working tree quedó limpio tras `init.sh`.

## Output de tests

```
backend:  Test Suites: 73 passed, 73 total   Tests: 880 passed, 880 total
frontend: Test Files  39 passed (39)         Tests  843 passed (843)
src/styles.tokens.test.ts                    Tests  276 passed (276)
```

## Notas para el reviewer

1. **R14 no está cumplido.** El acta es un esqueleto PENDIENTE; el motivo exacto está en la tabla de arriba y en el propio acta. No apruebes el cierre sin las secciones 1–3 rellenadas en vivo y un veredicto humano afirmativo. La sección 3 necesita el probe de DevTools del acta, porque `bg-inverse` aún no tiene consumidor. Si Tailwind no genera esas clases, el probe debe usar `var(--inverse*)` inline.
2. **El commit `38de843` (impl R8) se hizo con 2 tests en rojo.**
   - **Causa:** un defecto del test, no del CSS. El matcher de `color-scheme` de `c802b5a` perdió los `\s` dentro del template literal y fallaba contra un CSS correcto.
   - **Cómo pasó:** el commit se encadenó con `&&` tras un grep, sin mirar el resultado de vitest.
   - **Corrección:** `f02b0c7`, solo test, usa `String.raw`.
   - **Estado actual:** el CSS de `38de843` no cambió y el describe R8 está en verde. Queda anotado en la traza de R8.
3. **ESLint del archivo de test:** `npx eslint src/styles.tokens.test.ts` da 3 errores `no-unnecessary-condition` (los patrones `dark[token] === undefined`, `tokens[token] === undefined` y `theme[token] === undefined`). Ya existían en la base `dba99d1` (mismo número de apariciones) y no son de esta feature. `init.sh` solo ejecuta lint en el backend.
4. **MASTER §6, "Botones":** dice "superficie `--primary` (navy)". Queda desfasado, pero el brief limitaba la edición de MASTER a §1, §2, §9 y la subsección nueva, así que no se tocó. Conviene corregirlo en 47 o con autorización. Lo mismo vale para la fila "Colores" de la tabla de procedencia del preámbulo.
5. **Sin test (R12b):** la sincronización de `/DESIGN.md` no tiene test. Para revisarla, mira el frontmatter `colors`/`typography` y que no queden menciones de navy salvo la nota histórica de la Monochrome Rule.
6. **Tokens declarados sin consumidor:** `--canvas`, `--inverse*`, `text-*`, `rounded-container`/`rounded-tile` y `shadow-block`/`shadow-mark` no tienen consumidores hasta 47–49. El cambio visible de esta feature es el de los tokens existentes: la paleta, las badges y el `--input` más oscuro.
