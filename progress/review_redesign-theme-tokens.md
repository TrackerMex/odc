# review: redesign-theme-tokens (feature 46)
Fecha: 2026-11-30
Rama: `feat/odc-redesign`, rango `dba99d1..d076d4f` (15 commits, sin push)
Veredicto: **APROBADO SALVO R14**. El cierre queda bloqueado solo por R14: el acta de verificación en navegador está en PENDIENTE y le falta la firma humana. La feature **no** puede pasar a `done` hasta que un humano complete `progress/verify_redesign-theme-tokens.md` §1–§3 en vivo y firme un veredicto afirmativo en §4.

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
