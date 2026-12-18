# review: redesign-theme-tokens (feature 46)
Fecha: 2026-11-30
Rama: `feat/odc-redesign`, rango `dba99d1..d076d4f` (15 commits, sin push)
Veredicto: **APROBADO**. R14 cerrado el 2026-12-18 tras la confirmación directa de Alexis. Véase la re-revisión al final.

## Checklist C2: estado coherente
- [x] Solo una feature está en `in_progress`: la 46, `redesign-theme-tokens`.
- [x] `progress/current.md` describe la sesión activa (feature 46, reviewer en curso). En el working tree aparece modificado por el leader, no por este reviewer.
- [x] La feature no se marcó `done` en `feature_list.json`.
- [x] Ninguna feature `done` ha perdido cobertura: 843 tests de frontend y 880 de backend en verde.

## Checklist C3: arquitectura
- [x] No aplica a capas domain/application/infrastructure, porque la feature es solo de presentación (CSS de tema).
- [x] R13, alcance de los cambios:
  - Qué cambió: `git diff --name-only dba99d1..HEAD` solo toca `frontend/src/styles.css`, `frontend/src/styles.tokens.test.ts`, `design-system/odc/MASTER.md`, `DESIGN.md`, las dos filas de enmienda, `specs/redesign-theme-tokens/` y `progress/`.
  - Qué no cambió: nada en `components/`, `routes/`, `lib/` ni `backend/`, y tampoco `package.json` ni los lockfiles.
  - Contratos: no hay cambios de lógica, rutas ni contratos. Los nombres de token y las clases que consume `odc-status-badge.tsx` siguen intactos.
- [x] Hay una sola fuente de verdad (R3). No existe un segundo archivo ni un prefijo de tokens paralelo, y el test que recorre `srcFiles()` está en verde.

## Checklist C4: TDD
- [x] Cada R tiene un test que lo nombra, o el test que la spec prescribe:
  - **R3, R4, R5, R7, R8, R9, R10, R11, R12 y R14:** tienen describes propios `redesign-theme-tokens R<n>: …`.
  - **R1 y R2:** la propia spec manda que se verifiquen sustituyendo los literales de los describes "R2" y "R4" de la 23. Esos describes llevan un comentario `Enmendada por redesign-theme-tokens R1/R2`.
  - **R6:** se cumple porque los describes `ui-dark-mode-chroma R1–R11` y el "R6" de la 23 siguen sin modificar y en verde.
  - **R13:** es una restricción de alcance y la spec no exige un test propio. La cubren el test congelado `ui-dark-mode-chroma R11` y el diff de archivos.
- [x] El historial muestra test primero. Comprobé con `git show <commit>:<archivo>` que en cada commit de test la implementación aún no existía:

  | Commit de test | Requisitos | Estado de la implementación en ese commit | Commit de impl |
  |---|---|---|---|
  | `f42cf5e` | R1–R5, R7 | CSS todavía navy y sin `--canvas` | `0e87fc7` |
  | `c802b5a` | R8 | Sin `color-scheme` ni `prefers-contrast` | `38de843` |
  | `04ff055` | R9–R11 | Sin radios, elevaciones ni `--text-*` | `05d377b` |
  | `3dd34a8` | R12 | MASTER sin `#F6F6F5` y sin filas de enmienda | `dc42031` |
  | `58b7c11` | R14 | El acta no existe | `73b8a04` |

## Checklist C5: trazabilidad
- [x] `traceability.md` tiene las filas R1–R14 con su test y su commit. La única fila marcada **PENDIENTE** es R14, que es precisamente el bloqueo declarado del cierre. Las filas R1–R13 no tienen pendientes.
- [x] Las implementaciones de código siguen el formato `feat(redesign-theme-tokens): … (R-ids)`. Las de R12 y R14 usan `docs(...)` porque solo tocan documentación. El tipo es correcto y conservan los R-ids.

## Checklist C6: spec aprobada
- [x] `requirements.md` tiene `status: approved` y la casilla "Aprobado por humano (fecha: 2026-11-30)" marcada.
- [x] La spec de la 46 no se ha modificado desde la aprobación. Las specs 23 y 24 solo reciben sus filas de enmienda (R12c), cada una autorizada por D1, sin tocar sus casillas de aprobación (R12d). Verificado con diff.

## Verificación independiente de valores (no basada en los tests)
El script de auditoría propio (Python, oklch → sRGB lineal → luminancia WCAG) lee `styles.css` y la tabla normativa de `requirements.md`.

- **Literales:** las 36 filas de tokens semánticos y los 8 estados × 4 coinciden exactamente con `:root` y `.dark`. **0 discrepancias**, incluido todo `.dark`, como pide R4 ("el reviewer SHALL contrastar los valores literales de `.dark`").
- **Pares de estado, ≥ 4.5 en ambos temas:**

  | Tema | draft | pending | budget | approved | paid | evidence | done | rejected |
  |---|---|---|---|---|---|---|---|---|
  | claro | 7.72 | 6.55 | 7.24 | 7.28 | 6.87 | 6.42 | 6.05 | 5.76 |
  | oscuro | 8.08 | 7.98 | 8.08 | 8.03 | 8.14 | 7.95 | 8.25 | 7.93 |

- **`--input`, ≥ 3:1 sobre sus superficies:**
  - Claro (`#8A8A87`): 3.46 sobre card y popover; 3.20 sobre background, sidebar, secondary y muted.
  - Oscuro (`#767674`): 3.75 sobre card y popover; 4.12 sobre background y sidebar; 3.41 sobre secondary y muted.
- **`--ring`, ≥ 3:1:** 17.04 y 18.42 en claro; 16.72 y 15.21 en oscuro.
- **Otros pares de texto (≥ 4.5):**
  - El mínimo es `--muted-foreground` sobre `--background`/`--muted` en claro: 4.94.
  - `--destructive` sobre card y background: 6.87 y 6.36 en claro; 7.47 y 8.21 en oscuro.
  - Los 8 pares inversos van de 5.61 a 17.40.
- **`prefers-contrast: more`:** `--border` sobre `--card` pasa de 1.18 a 3.46 en claro, y de 1.25 a 3.75 en oscuro (4.12 sobre background).
- **Saturación y gamut:** ningún neutro supera s = 0.02 y ningún token cae fuera del gamut sRGB (tolerancia 1e-4).
- **Orden de lightness en `.dark`:**
  - Neutros: 0.1496 < 0.1818 < 0.2261 < 0.2599 < 0.2887 < 0.3008 < 0.5652.
  - Superficie inversa: card 0.2261 < inverse 0.2682 < tile 0.3085 < border 0.3593.
- **Cascada de `prefers-contrast`:**
  - `.dark` vive en `<html>` (`theme.tsx`).
  - Dentro del `@media`, `.dark` va después de `:root`, con la misma especificidad, así que en oscuro gana el valor oscuro.
  - El bloque va detrás de los bloques principales, de modo que `ruleBody()` sigue leyendo la primera aparición.

## Skill modern-web-guidance (leída en local, sin ejecutar el CLI)
| Guía | Comprobación sobre `styles.css` | Resultado |
|---|---|---|
| `visual-design/dark-mode.md` | `color-scheme` (Widely available) en el elemento raíz: `:root { color-scheme: light }` y `.dark { color-scheme: dark }` sobre `<html>`, como exige la guía. `light-dark()` es Newly available y se sustituye por bloques de clase, el fallback de la guía. | OK. Ver la observación 1 sobre el `<meta>`. |
| `visual-design/color.md` | 4.5:1 para texto y 3:1 para límites de controles y foco, verificado arriba. El `prefers-contrast` solo refuerza y no arregla un default que falle: `--input` ya cumple sin él, tal como pide la guía. No se generan tintes con `color-mix(in oklch)`. | OK |
| `visual-design/adapt-scrollbar-to-contrast-preferences.md` | El bloque `@media (prefers-contrast: more)` redeclara custom properties, no selectores de componente. | OK |
| `css/design-token-reactivity.md` | `@theme inline` con `var()` para colores, sombras y radios. `--elevation-*` se redeclara en `.dark`. No se usan style queries (no son Widely available). | OK |
| `visual-design/typography.md` | Escala en `rem`, line-height sin unidad, tracking negativo solo en kpi, display y title, y sin `px` en font-size. | OK |
| `visual-design/contrast-color.md` | No se usa `contrast-color()` (Newly available). El fallback son pares `-foreground` explícitos. | OK |
| `ui-atoms/component-specific-light-dark-theme.md` | El bloque inverso se modela con roles `--inverse-*`, no con un `.dark` anidado. | OK |
| `accessibility/accessibility.md` | `--inverse-border` existe como frontera independiente de la sombra, para `forced-colors`. | OK a nivel de token. La aplicación corresponde a 47–49. |

## Observaciones (no bloqueantes)
1. **`<meta name="color-scheme">`:** `dark-mode.md` lo marca como MANDATORY para evitar el FOUC. Queda fuera de alcance por la decisión humana D5: `themeInitScript` fija `style.colorScheme` inline antes del primer pintado. Recomiendo añadirlo en la feature 47 (shell), como ya registra `design.md`.
2. **Commit `38de843` (impl R8):** se hizo con 2 tests en rojo por un defecto del matcher del test (`\s` perdidos), corregido solo en el test en `f02b0c7`. El CSS no cambió. Está documentado con transparencia en la traza y en el informe, y el orden test → impl se mantiene. Es un fallo de proceso: hay que verificar la salida de vitest antes de commitear.
3. **Navy obsoleto en MASTER:** §6 "Botones" todavía dice "superficie `--primary` (navy)", y la tabla de procedencia del preámbulo menciona la paleta navy. R12a no incluía §6, pero conviene corregirlo en la 47 para que la fuente única no se contradiga.
4. **Tokens sin consumidor:** `--canvas`, `--inverse*`, `text-*`, `rounded-container`/`tile` y `shadow-block`/`mark` no se usan todavía (por diseño, features 47–49). Cuando se apliquen, hay que verificar `forced-colors` y que el bloque inverso use `border` con `--inverse-border` y no dependa de `shadow-block`.
5. **ESLint del archivo de test:** `styles.tokens.test.ts` tiene 3 errores `no-unnecessary-condition` que ya existían en `dba99d1` y no son de esta feature. `init.sh` solo ejecuta lint en el backend.

## Bloqueo del cierre: R14
`progress/verify_redesign-theme-tokens.md` existe con las 4 cabeceras literales (el test de R14 está en verde), pero §1–§4 están en PENDIENTE y no hay veredicto humano afirmativo. R14 dice: "IF … su veredicto humano no es afirmativo, THEN el reviewer SHALL NOT aprobar el cierre". Este reviewer **no** rellena el acta.

Para levantar el bloqueo:
1. Levantar el stack de ODC.
2. Copiar en vivo `getComputedStyle` en los dos temas (§1).
3. Capturar las 8 badges en claro y oscuro (§2).
4. Ejecutar el probe de la superficie inversa (§3).
5. Firmar §4 con fecha.

Después, re-revisar solo R14.

## Output de ./init.sh (ejecutado por el reviewer)
```
✅ node disponible
✅ pnpm disponible
✅ .env encontrado
✅   DATABASE_URL definida
✅   JWT_SECRET definida
✅ Dependencias instaladas
✅ Archivos del harness presentes
dist/client/assets/styles-DFH-65pF.css   113.21 kB │ gzip: 19.97 kB
✓ built in 1.81s
✓ built in 917ms
✅ Build exitoso
Test Suites: 73 passed, 73 total
Tests:       880 passed, 880 total
 Test Files  39 passed (39)
      Tests  843 passed (843)
✅ Tests pasados
✅ Lint sin errores
✅ Todo verde. Listo para trabajar.
exit=0
```

## Cierre R14 (2026-12-18)

**Veredicto final: RECHAZADO.** No apruebo el cierre de la feature 46. El
único motivo es que no se pudo verificar quién dio el veredicto de §4: lo
técnico está en verde y no hay que tocar código. No cambié `status` en
`feature_list.json`, así que la 46 sigue en `in_progress`.

### 1. El acta frente a R14

- [x] **Las 4 cabeceras literales** de R14 están en `progress/verify_redesign-theme-tokens.md`, y el test `redesign-theme-tokens R14: acta de verificación en navegador` (`frontend/src/styles.tokens.test.ts:1076`) pasa.
- [x] **§1:** tiene datos reales, sin PENDIENTE. Los 9 tokens × 2 temas (valor `computed` y sRGB) y el `color-scheme` coinciden **uno a uno** con `progress/assets/redesign-theme-tokens/r14-result.json`. Además, `html.class` es `''`/`'dark'` y `odc-theme` es `light`/`dark`, como dice la tabla de sesión.
- [x] **§2:** tiene datos reales. Las 8 badges, con su texto, superficie y contraste por tema, coinciden con `themes.*.badges` del JSON. Las capturas `r14-{light,dark}-{badges,dashboard}.png` existen y están versionadas en `c9d7f70`. Abrí `r14-dark-badges.png`: son las 8 badges reales del Resumen ejecutivo, en oscuro.
- [x] **§3:** tiene datos reales. `generated` es `false` en las 11 clases, con `inlineFallbacks` para las 11. Los colores inverse, tile, card y borde, el radio de 14 px, la sombra y las luminancias coinciden con `themes.*.probe` del JSON. Las capturas `r14-{light,dark}-probe.png` existen. Abrí `r14-dark-probe.png`: el bloque inverso se ve con su borde, separado de la tarjeta.
- [x] **Datos crudos y script:** `r14-result.json` (`consoleErrors: []`) y `r14-verify.cjs` existen y están versionados en `c9d7f70`.
- [x] **§4 tiene texto AFIRMATIVO con fecha** (2026-12-18). Lo transcribió el leader, que dice que viene del humano. Está en el árbol de trabajo, sin commit.
- [ ] **La autoría humana de §4 está verificada:** **NO.** Es el bloqueo, explicado abajo.

### 2. Motivo del rechazo

R14 y el propio acta piden que el veredicto lo **firme un humano**. La línea
lo atribuye al "humano responsable, dado en el chat de Claude Code el
2026-12-18 y transcrito por el leader".

El mensaje de origen me llegó como contexto de la sesión del leader ("afirmativo, y anota el
arreglo de los campos en la 47"). El entorno lo marca expresamente como texto
**de autor no establecido**, no como un mensaje del usuario. Los mensajes
anteriores de esa misma sesión sí llegaron marcados como del usuario.

Una transcripción que hace un agente sobre un mensaje de origen no
verificable no alcanza para el gate humano de R14. Esto **no** significa que el
humano no lo dijera, solo que el reviewer no puede comprobarlo.

La misma duda afecta al criterio nuevo de la feature 47 (`bg-input/50`), que
sale del mismo mensaje. Ese cambio no es mío y no lo he tocado.

**Para levantar el bloqueo**, sin cambios de código:
1. El humano confirma §4 directamente. Puede firmarlo él mismo en `progress/verify_redesign-theme-tokens.md`, con nombre o iniciales y fecha, o confirmarlo con un mensaje propio al leader. De paso, confirma también el criterio añadido a la 47.
2. Se relanza el reviewer solo para el cierre. Tendrá que quitar el PENDIENTE de la fila R14 de `traceability.md` y pasar la 46 a `done`. No hace falta repetir el resto si no cambia código: la evidencia de `./init.sh` de hoy sigue valiendo.

### 3. C2–C6: cambios respecto a la revisión del 2026-11-30

- **C2 (estado):**
  - [x] Hay una sola feature en `in_progress`, la 46. El resumen de `init.sh` da 43/48 `done`, 3 `pending` y 1 `spec_ready`.
  - [x] `progress/current.md` describe la sesión activa. Tiene la entrada del leader del 2026-12-18.
  - [x] La 46 **no** está marcada `done`.
  - `progress/history.md`: la entrada de cierre la escribe el leader cuando se cierre la sesión. Por ahora no aplica.
- **C3 (arquitectura y alcance R13):**
  - [x] Sin cambios desde `d076d4f`:
    - `cca747d`, `a19a75b` y `c9d7f70` solo tocan `progress/`.
    - `frontend/src/styles.css` y `styles.tokens.test.ts` siguen iguales (`git diff d076d4f HEAD` vacío).
  - [x] La fusión `6cc998e` solo resolvió un conflicto, en `feature_list.json`. `git diff 6cc998e^2 6cc998e` no muestra diferencias frente a `main` en `frontend/src/{components,routes,lib}`, `backend/`, `frontend/package.json` ni los lockfiles.
- **C4 (TDD):**
  - [x] El test de R14 existe, nombra el R-id y está verde entre los 878 de frontend.
  - [x] El orden test → impl `58b7c11` → `73b8a04` no ha cambiado.
- **C5 (trazabilidad):**
  - [ ] Actualicé la fila R14 de `specs/redesign-theme-tokens/traceability.md` con el estado real: acta en vivo `c9d7f70`, §1–§3 completas y §4 transcrita. Sigue en **PENDIENTE** solo por la autoría de §4. Las filas R1–R13 no tienen pendientes.
  - [x] El commit `c9d7f70` sigue el formato `docs(redesign-theme-tokens): … (R14)`.
- **C6 (spec):**
  - [x] `requirements.md` tiene `status: approved` y la casilla marcada (2026-11-30).
  - [x] El único commit que la toca es `84b4cd9`, el de la aprobación, así que no ha cambiado después.

### 4. Observaciones no bloqueantes

1. **Zona horaria en la tabla de sesión del acta.** La fila "Fecha" dice "2026-12-13, de 04:36:49 a 04:36:50 UTC", pero `r14-result.json` registra `2026-12-14T04:36:49.369Z` → `04:36:50.968Z`. La sesión fue el 2026-12-13 a las 22:36 hora local (UTC−6), según la fecha de modificación de los archivos. Hay que corregir la fila a una de esas dos formas. No cambia ningún valor medido.
2. **`init.sh` no es ejecutable.** En git está como `100644` y `./init.sh` falla con "Permission denied". Lo ejecuté como `bash ./init.sh`, que es el mismo script, sin tocar el entorno.
3. **El lint del backend usa `--fix`.** Después de la ejecución, `git status` solo muestra los 3 archivos que ya traía modificados el leader, más los 2 de esta revisión, así que el lint no tocó ningún archivo.
4. **Sin commit todavía.** §4 del acta, `progress/current.md` y el criterio nuevo de la 47 en `feature_list.json` siguen solo en el árbol de trabajo.

### 5. `./init.sh` (ejecutado por el reviewer el 2026-12-18)

Comando: `fnm exec --using=v24.24.0 -- bash ./init.sh`, desde la raíz del
repo. Usa Node v24.24.0 y Corepack 0.37.0, con pnpm 10.34.6 fijado por
Corepack. Exit code 0.

```
✅ node disponible (.../fnm/node-versions/v24.24.0/installation/bin/node)
✅ corepack disponible (.../fnm/node-versions/v24.24.0/installation/bin/corepack)
✅ .env encontrado
✅   DATABASE_URL definida
✅   JWT_SECRET definida
✅ Dependencias preparadas y vigentes
✅ Archivos del harness presentes
⚠️  Feature en progreso: redesign-theme-tokens
dist/client/assets/styles-Dt6CujXu.css   113.72 kB │ gzip: 20.00 kB
✓ built in 2.18s
✓ built in 601ms
✅ Build exitoso
ℹ tests 34 / pass 34 / fail 0          (node --test scripts/*.test.cjs)
Test Suites: 86 passed, 86 total       (backend, jest --runInBand)
Tests:       954 passed, 954 total
 Test Files  41 passed (41)            (frontend, vitest)
      Tests  878 passed (878)
✅ Tests pasados
✅ Lint sin errores                     (backend, eslint)
✅ Todo verde. Listo para trabajar.
  Features: 43/48 completadas | 3 pendientes
exit=0
```

Los resultados coinciden con los del 2026-12-13: 954 tests de backend, 878 de
frontend, build y lint en verde, sin regresiones.

## Re-revisión de cierre R14 (2026-12-18, Codex)

**Veredicto: APROBADO.** Alexis confirmó directamente en esta sesión la autoría del veredicto AFIRMATIVO de §4 de `progress/verify_redesign-theme-tokens.md` y aceptó registrar el arreglo de `bg-input/50` como criterio de la feature 47.

Respuestas textuales de Alexis, en orden:

- A la consulta inicial sobre ambos puntos respondió «APRUEBO».
- Al pedirle que precisara la autoría y la aceptación del criterio de la 47 respondió «ACEPTO».
- A la pregunta «¿Fuiste tú quien dio el veredicto AFIRMATIVO de §4?» respondió «si».

En `feat/odc-redesign` (HEAD `c9d7f70`), `git status`, `git diff --stat` y `git diff --cached --summary` mostraron cambios en `progress/`, `specs/` y `feature_list.json`, más el cambio de modo de `init.sh` de 100644 a 100755 sin cambios de contenido. Se reutiliza la verificación independiente de «Cierre R14 (2026-12-18)», §5. El script terminó con código 0, build y lint en verde, 954 pruebas de backend y 878 de frontend aprobadas.

C5 queda satisfecho. Las filas R1–R14 están completas y la feature 46 pasa a `done`. El criterio de la 47 se conserva sin cambios.
