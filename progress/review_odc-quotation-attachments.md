# review: odc-quotation-attachments
Fecha: 2026-12-18T16:14:20-06:00  
Veredicto: APROBADO (tercera revisión, 2026-12-18)

Revisión de la feature 44 en `feat/odc-quotation-attachments`, rango `origin/main..a2ea2ae`. Se mantiene `in_progress`. Leí ambos informes, las cuatro piezas de la spec, el historial, los cambios de producción y de pruebas y las seis capturas de 375 y 1440 px. Las verificaciones independientes terminaron con código 0. El almacenamiento se simuló en las pruebas. No se contactó a Cloudinary.

## Checklist C2 — Estado coherente

- [x] Solo la 44 figura en curso. Cada una de las 43 finalizadas referencia al menos un archivo de pruebas presente en el repositorio.
- [x] `progress/current.md` identifica la sesión activa, la rama y el relevo de frontend a revisión.
- [x] `progress/history.md` registra el ajuste de la spec y el cierre de backend. La sesión de integración sigue abierta.

## Checklist C3 — Arquitectura

- [x] El dominio no importa infraestructura.
- [x] Los contratos de repositorio son interfaces puras.
- [x] Aplicación consume puertos para persistencia y almacenamiento. Reutiliza `GetOdcUseCase` para la visibilidad según el diseño y el patrón de factura y comprobante.
- [x] Infraestructura implementa los puertos, los controles transaccionales y la traducción HTTP. La decisión de permiso de escritura está en `checkQuotationEdit`.

## Checklist C4 — TDD

- [x] R1–R7 tienen pruebas. Los casos nuevos heredan el R-id de su `describe` o lo incluyen en `it`. Comprobé los nombres de la matriz en las dos suites e2e de cotizaciones, la suite HTTP y las de formulario y detalle.
- [x] Los 13 commits `test(...)` solo modifican pruebas. Ningún `feat(...)` modifica pruebas.
- [x] Hay prueba previa a la implementación inicial de cada requisito.
- [ ] Todos los commits de prueba preceden a su implementación correspondiente. Hay una excepción en R5.

| Requisito | Pruebas previas | Implementación |
|---|---|---|
| R1 | b09ae2e | 45bc293 |
| R1 UTF-8 | 16e321f | e272b85 |
| R2 | 32a71f7 | 2dbbab8 |
| R3 | 8a6d6a9, 88cd1af | 39a7619 |
| R4 | b1bb4ac | 08b2df9 |
| R5 | 7194fe8 | 33369f2, luego ajuste de prueba ce3e716 |
| R6 API | fcb947c | af7242a |
| R6 interfaz | 874d7d6, 6b6ffc8 | 8b43023 |
| R7 | 69bc547, 0582fa2 | 9285706 y documentación 23282f6 |

## Checklist C5 — Trazabilidad

- [x] `specs/odc-quotation-attachments/traceability.md` tiene siete filas completas, sin filas pendientes. Los hashes y pruebas corresponden al historial.
- [x] Los diez commits `feat` siguen el formato de alcance, descripción y R-id.
- [ ] Actualización por ciclo conforme a `docs/verification.md`, apartado «Disciplina TDD», punto 4.

## Checklist C6 — Spec aprobada

- [x] `requirements.md` tiene `status: approved` y casilla fechada el 2026-11-13.
- [x] El único cambio de ese archivo en el rango fue e1c9d20, antes de b09ae2e. Solo cambió el estado y la marca. R1–R7 permanecieron intactos.
- [x] Alexis confirmó directamente en esta terminal la aprobación previa de R1–R7 del 13 de noviembre de 2026 con la respuesta «Si confirmo». C6 se cumple.

## Observaciones

1. **R5 y R6 · Pérdida de resultados por archivo al cambiar de estado.** En `frontend/src/components/odc/odc-quotations.tsx:132–194`, si se seleccionan A, B y C y otra sesión envía la ODC durante B, el 409 seguido de una lectura en PENDIENTE_ADMIN dispara un aviso solo para B y corta el bucle. C queda sin procesar y sin aviso. Además, `onChange(current)` propaga el nuevo estado por `odc-form.tsx:729–740` y `frontend/src/routes/_authenticated/odcs/$id.tsx:111–137` desmonta el formulario. Se pierden los fallos anteriores guardados en el editor. La prueba de conflicto en `odc-form.test.tsx:1111–1119` selecciona un solo archivo y no comprueba los resultados del lote.
2. **R5 · Resultado incierto después de un envío.** En `backend/src/modules/odc/application/use-cases/upload-quotation.usecase.ts:51–71`, el control de estado precede a la búsqueda de la operación en `infrastructure/repositories/quotation.typeorm.repository.ts:43–59`. Si se confirma una carga, se pierde la respuesta y otra sesión envía la orden, repetir la misma clave y contenido recibe 409 antes de consultar el ticket. La lista devuelve solo identificador y nombre. Con dos cotizaciones homónimas el usuario no puede identificar cuál corresponde a su operación incierta. El reintento probado en `backend/test/odc-quotations.e2e-spec.ts:280–318` conserva el estado editable. El problema es la identificación del resultado, no un permiso para adjuntar en un estado cerrado.
3. **R5 · Secuencia de C4.** En `backend/test/odc-quotations.e2e-spec.ts:283–290`, ce3e716 cambió la simulación para confirmar por una segunda conexión después de 33369f2. No hay otro `feat` de R5 posterior. El caso de respuesta perdida ya existía en 7194fe8. La excepción afecta al orden estricto solicitado para cada commit de prueba.
4. **R1–R7 · Registro tardío de C5.** El historial de `specs/odc-quotation-attachments/traceability.md` solo contiene 23282f6 y a2ea2ae en este rango. Los ciclos de backend se registraron juntos después de las implementaciones y el de interfaz después de 8b43023. La matriz final está completa.

### Comprobaciones sin incidencias

- **R1 y R2.** La asociación modifica versión y fecha sin editar partidas, proveedor, historial ni importes. El selector exige una orden guardada y no llama a `persist` ni a `submit`. El parser compartido comprueba MIME, firma, campos, un archivo y el límite inclusivo de 10 MiB.
- **R3 y R6.** Los borradores ajenos quedan fuera de lectura y descarga. El resto sigue la visibilidad de ODC. La descarga comprueba los dos UUID y redirige temporalmente. Solo el creador DIRECTOR_OPS escribe en BORRADOR o RECHAZADA. Los DTO de datos proyectan únicamente `id` y `name` para cada cotización. Enviar y aprobar siguen disponibles sin documentos.
- **R4 y R5.** La retirada reactiva el ticket original, comprueba versión, creador y estado y elimina la asociación en una misma transacción. La recuperación comprueba referencias en las tres clases de archivo y usa `deleteIfOwned`. Se verificaron rollback, proveedor caído, reinicio, reintento en estado editable y carreras con carga, edición, envío y reenvío.
- **R7.** `backend/scripts/sql/042-odc-quotations.sql` engloba el DDL en una transacción. La suite aplicó 038 y 041, comparó datos históricos, comprobó la lista vacía y provocó una colisión en el último índice. Tras el rollback se conservaron los datos y desaparecieron la tabla y columnas nuevas. Pasaron las regresiones de factura, comprobante y recuperación.

## Output de ./init.sh

`fnm exec --using v24.24.0 ./init.sh` terminó con código 0. Salida sin códigos de color.

```text
══════════════════════════════════════════
  INIT — ODC (Harness SDD)
══════════════════════════════════════════

→ Verificando entorno...
✅ node disponible (/home/dev/.local/share/fnm/node-versions/v24.24.0/installation/bin/node)
✅ corepack disponible (/home/dev/.local/share/fnm/node-versions/v24.24.0/installation/bin/corepack)

→ Verificando variables de entorno...
✅ .env encontrado
✅   DATABASE_URL definida
✅   JWT_SECRET definida

→ Verificando preparación de dependencias...
✅ Dependencias preparadas y vigentes

→ Verificando coherencia del harness...
✅ Archivos del harness presentes
⚠️  Feature en progreso: odc-quotation-attachments

→ Build...

> backend@0.0.1 build /home/dev/Documents/sites/odc/backend
> nest build


> frontend@ build /home/dev/Documents/sites/odc/frontend
> vite build

vite v8.1.5 building client environment for production...
[2Ktransforming...
[@tanstack/devtools-vite] Removed devtools code from: /src/routes/__root.tsx

✓ 4063 modules transformed.
rendering chunks...
computing gzip size...
dist/client/assets/inter-vietnamese-wght-normal-CBcvBZtf.woff2     10.25 kB
dist/client/assets/inter-greek-ext-wght-normal-DlzME5K_.woff2      11.23 kB
dist/client/assets/inter-cyrillic-wght-normal-DqGufNeO.woff2       18.74 kB
dist/client/assets/inter-greek-wght-normal-CkhJZR-_.woff2          18.99 kB
dist/client/assets/inter-cyrillic-ext-wght-normal-BOeWTOD4.woff2   25.96 kB
dist/client/assets/inter-latin-wght-normal-Dx4kXJAl.woff2          48.25 kB
dist/client/assets/inter-latin-ext-wght-normal-DO1Apj_S.woff2      85.06 kB
dist/client/assets/styles-B4dd7-5p.css                            113.18 kB │ gzip:  19.74 kB
dist/client/assets/separator-B02dCtu5.js                            0.05 kB │ gzip:   0.07 kB
dist/client/assets/monthly-summary-CKRVZH3e.js                      0.08 kB │ gzip:   0.09 kB
dist/client/assets/new-CKRVZH3e.js                                  0.08 kB │ gzip:   0.09 kB
dist/client/assets/useRender-PnKLwDfK.js                            0.10 kB │ gzip:   0.11 kB
dist/client/assets/chevron-down-BKSOAoYL.js                         0.12 kB │ gzip:   0.14 kB
dist/client/assets/chevron-right-BCFJZty9.js                        0.13 kB │ gzip:   0.14 kB
dist/client/assets/use-authenticated-user-BdyUzOBB.js               0.13 kB │ gzip:   0.13 kB
dist/client/assets/skeleton-v6Me-q99.js                             0.24 kB │ gzip:   0.20 kB
dist/client/assets/circle-alert-DybOpjhX.js                         0.25 kB │ gzip:   0.18 kB
dist/client/assets/typeof-B5XbjTb1.js                               0.27 kB │ gzip:   0.16 kB
dist/client/assets/tasks-ozK_Q866.js                                0.28 kB │ gzip:   0.23 kB
dist/client/assets/_id-CLHuj8Tw.js                                  0.30 kB │ gzip:   0.24 kB
dist/client/assets/refresh-cw-BCWSKxM6.js                           0.32 kB │ gzip:   0.22 kB
dist/client/assets/_authenticated-C3I6JPIO.js                       0.52 kB │ gzip:   0.35 kB
dist/client/assets/rolldown-runtime-QTnfLwEv.js                     0.69 kB │ gzip:   0.42 kB
dist/client/assets/_authenticated-Cx5bYGSk.js                       0.73 kB │ gzip:   0.46 kB
dist/client/assets/useNavigate-BVMntIxV.js                          0.77 kB │ gzip:   0.45 kB
dist/client/assets/new-ByyjYFOD.js                                  1.21 kB │ gzip:   0.69 kB
dist/client/assets/createLucideIcon-DcQ4kBSe.js                     1.23 kB │ gzip:   0.71 kB
dist/client/assets/table-jJWO4e2o.js                                1.29 kB │ gzip:   0.53 kB
dist/client/assets/card-DNzzk68y.js                                 1.57 kB │ gzip:   0.59 kB
dist/client/assets/odc-page-state-D52v_BvB.js                       1.65 kB │ gzip:   0.69 kB
dist/client/assets/alert-BgK1i4EB.js                                1.95 kB │ gzip:   0.84 kB
dist/client/assets/tasks-aVoXJ_Nj.js                                2.50 kB │ gzip:   1.17 kB
dist/client/assets/odc-status-badge-UsRonB7m.js                     2.64 kB │ gzip:   1.07 kB
dist/client/assets/dialog-BsTvz0yY.js                               2.73 kB │ gzip:   1.09 kB
dist/client/assets/field-IfjoNG65.js                                2.94 kB │ gzip:   1.11 kB
dist/client/assets/login-BNP1faz5.js                                3.59 kB │ gzip:   1.53 kB
dist/client/assets/api-y0Ob0Q7M.js                                  4.38 kB │ gzip:   1.73 kB
dist/client/assets/preload-helper-CrUqT8dK.js                       6.73 kB │ gzip:   2.33 kB
dist/client/assets/jsx-runtime-CIxEorsV.js                          7.89 kB │ gzip:   2.98 kB
dist/client/assets/executive-task-table-BzHO-rQZ.js                 8.55 kB │ gzip:   3.09 kB
dist/client/assets/DialogTitle-kQlWm-gK.js                          9.47 kB │ gzip:   3.33 kB
dist/client/assets/purify.es-DuRL7t6i.js                           26.87 kB │ gzip:  10.45 kB
dist/client/assets/_id-CkcSaatD.js                                 29.03 kB │ gzip:   7.35 kB
dist/client/assets/odc-form-BhsNUQ9D.js                            29.89 kB │ gzip:  10.07 kB
dist/client/assets/select-Bt6-dp2N.js                              30.52 kB │ gzip:  11.07 kB
dist/client/assets/useCompositeListItem-BhNbtjPU.js                41.04 kB │ gzip:  15.40 kB
dist/client/assets/input-wVByKUpo.js                               45.61 kB │ gzip:  15.79 kB
dist/client/assets/executive-query-CUq8FGwF.js                     63.88 kB │ gzip:  17.88 kB
dist/client/assets/composite-Bsy62ZXL.js                           69.42 kB │ gzip:  23.99 kB
dist/client/assets/_authenticated-CV0Uiop7.js                      75.80 kB │ gzip:  22.99 kB
dist/client/assets/date-picker-8rcqcwLb.js                         80.21 kB │ gzip:  23.20 kB
dist/client/assets/index.es-BVI-yroT.js                           151.36 kB │ gzip:  48.90 kB
dist/client/assets/html2canvas-BswC5BpG.js                        199.56 kB │ gzip:  46.78 kB
dist/client/assets/index-Bvy_pIZD.js                              308.18 kB │ gzip:  97.93 kB
dist/client/assets/executive-dashboard-BkdCzl4t.js                351.42 kB │ gzip: 104.24 kB
dist/client/assets/monthly-summary-DjfmnOUg.js                    427.28 kB │ gzip: 139.42 kB

✓ built in 1.54s
vite v8.1.5 building ssr environment for production...
[2Ktransforming...
[@tanstack/devtools-vite] Removed devtools code from: /src/routes/__root.tsx

✓ 182 modules transformed.
rendering chunks...
computing gzip size...
dist/server/assets/separator-DMxjynHL.js                     0.06 kB │ gzip:  0.08 kB
dist/server/assets/new-CVm4cYqk.js                           0.24 kB │ gzip:  0.17 kB
dist/server/assets/monthly-summary-CcF2G_28.js               0.25 kB │ gzip:  0.18 kB
dist/server/assets/empty-plugin-adapters-YdH6Vqte.js         0.28 kB │ gzip:  0.18 kB
dist/server/assets/start-BKWV9yDX.js                         0.28 kB │ gzip:  0.20 kB
dist/server/assets/use-authenticated-user-Rn_cqtjW.js        0.29 kB │ gzip:  0.19 kB
dist/server/assets/skeleton-0FpdSNAv.js                      0.36 kB │ gzip:  0.26 kB
dist/server/assets/tasks-ypGK8TNS.js                         0.51 kB │ gzip:  0.32 kB
dist/server/assets/_id-DdtDvYXO.js                           0.55 kB │ gzip:  0.34 kB
dist/server/assets/new-DGFbDAEA.js                           0.70 kB │ gzip:  0.34 kB
dist/server/assets/_id-ChB9UBaQ.js                           0.92 kB │ gzip:  0.47 kB
dist/server/assets/tasks-B11YZBAY.js                         0.94 kB │ gzip:  0.45 kB
dist/server/assets/_authenticated-CAb4h9cV.js                0.96 kB │ gzip:  0.49 kB
dist/server/assets/monthly-summary-BvVxFRYo.js               1.05 kB │ gzip:  0.54 kB
dist/server/assets/_authenticated-CGLyVSao.js                1.33 kB │ gzip:  0.63 kB
dist/server/assets/session-DxMHhmUk.js                       1.34 kB │ gzip:  0.74 kB
dist/server/assets/_authenticated-BNp4EQde.js                1.37 kB │ gzip:  0.61 kB
dist/server/assets/table-9uTQvSqZ.js                         1.74 kB │ gzip:  0.62 kB
dist/server/assets/alert-BC9aomen.js                         1.86 kB │ gzip:  0.73 kB
dist/server/assets/new-DrxchAnu.js                           1.95 kB │ gzip:  0.90 kB
dist/server/assets/card-SMgwy6L8.js                          2.02 kB │ gzip:  0.66 kB
dist/server/assets/odc-page-state-DJEvlzJ9.js                2.07 kB │ gzip:  0.75 kB
dist/server/assets/_authenticated-C89Xjy7M.js                3.22 kB │ gzip:  1.23 kB
dist/server/assets/odc-status-badge-DqoBub1x.js              3.26 kB │ gzip:  1.25 kB
dist/server/assets/dialog-nBbGJSM3.js                        3.35 kB │ gzip:  1.04 kB
dist/server/assets/_tanstack-start-manifest_v-Cqsx4K2h.js    3.64 kB │ gzip:  1.05 kB
dist/server/assets/field-ByEyXDG-.js                         3.77 kB │ gzip:  1.26 kB
dist/server/assets/input-DHm-_SZW.js                         3.83 kB │ gzip:  1.25 kB
dist/server/assets/router-CMXGmt0Z.js                        3.83 kB │ gzip:  1.35 kB
dist/server/assets/tasks-uBTcHV47.js                         4.14 kB │ gzip:  1.51 kB
dist/server/assets/select-B75V-Uno.js                        4.98 kB │ gzip:  1.55 kB
dist/server/assets/login-DTPuZf41.js                         6.38 kB │ gzip:  2.02 kB
dist/server/assets/toast-BN_BdhlK.js                         6.70 kB │ gzip:  1.82 kB
dist/server/assets/api-BYIPL7kj.js                           7.18 kB │ gzip:  2.16 kB
dist/server/assets/executive-query-BlrRk1Zv.js               8.50 kB │ gzip:  2.86 kB
dist/server/assets/date-picker-DxtD5WDj.js                   9.51 kB │ gzip:  2.85 kB
dist/server/assets/executive-task-table-Ce39H5cS.js         13.72 kB │ gzip:  3.75 kB
dist/server/assets/monthly-summary-D37dNKtv.js              24.65 kB │ gzip:  6.01 kB
dist/server/assets/executive-dashboard-BxADIzuy.js          28.35 kB │ gzip:  7.52 kB
dist/server/assets/_authenticated-DwIWVwsM.js               38.51 kB │ gzip:  9.15 kB
dist/server/assets/odc-form-CVW1HHvn.js                     41.67 kB │ gzip:  9.59 kB
dist/server/assets/_id-BGtcAH-R.js                          49.91 kB │ gzip:  9.21 kB
dist/server/server.js                                      172.69 kB │ gzip: 43.17 kB

✓ built in 560ms
✅ Build exitoso

→ Ejecutando tests...
✔ R1: preparation pins Corepack pnpm even when global pnpm differs (8.234418ms)
✔ R1: reject a floating or mismatched declared manager before installation (1.468018ms)
✔ R2: repeated warm checks and starts are readonly, bounded and never install (5.998236ms)
✔ R2: frontend Docker start launches only Vite and preserves its network binding (2.271381ms)
✔ R3: reject changed content of package.json before any server or installer (3.702748ms)
✔ R3: reject changed content of pnpm-lock.yaml before any server or installer (1.116709ms)
✔ R3: reject changed content of .npmrc before any server or installer (0.951149ms)
✔ R3: reject changed content of pnpm-workspace.yaml before any server or installer (1.083845ms)
✔ R3: reject added optional .npmrc (2.929613ms)
✔ R3: reject removed optional .npmrc (1.318709ms)
✔ R3: reject added optional pnpm-workspace.yaml (1.529025ms)
✔ R3: reject removed optional pnpm-workspace.yaml (1.414304ms)
✔ R3: reject incompatible runtime format (0.780218ms)
✔ R3: reject incompatible runtime platform (1.014501ms)
✔ R3: reject incompatible runtime arch (0.807651ms)
✔ R3: reject incompatible runtime nodeMajor (0.800898ms)
✔ R3: reject incompatible runtime nodeAbi (0.797752ms)
✔ R3: reject incompatible runtime pnpm (1.078545ms)
✔ R3: missing node_modules/.odc-dependencies/metadata.json requires explicit Docker synchronization (0.895432ms)
✔ R3: missing node_modules/.modules.yaml requires explicit Docker synchronization (0.766332ms)
✔ R3: missing node_modules/@nestjs/cli/bin/nest.js requires explicit Docker synchronization (0.871434ms)
✔ R3: wrong installed pnpm metadata never starts (1.013409ms)
✔ R4: successful explicit frozen setup publishes inputs and permits readonly reuse (2.007851ms)
✔ R4: exit during setup invalidates the previous marker without removing dependencies (1.861839ms)
✔ R4: throw during setup invalidates the previous marker without removing dependencies (1.617968ms)
✔ R4: mutate during setup invalidates the previous marker without removing dependencies (1.083234ms)
✔ R4: a fresh setup removes stale optional snapshots using only known files (2.179283ms)
✔ R3: accept pnpm modules metadata in JSON and YAML formats (0.790869ms)
✔ R6: executable init configuration only guards dependencies and preserves full verification (6.916721ms)
✔ R6: unprepared dependencies stop init before frontend guard and expensive checks (3.704301ms)
✔ R1: both manifests and development images pin the same exact manager with frozen installs (1.745234ms)
✔ R2 R5: Compose guards both daily commands and preserves isolated dependency volumes (0.642201ms)
✔ R5: Docker snapshot executes against real build inputs and publishes portable runtime metadata (60.422008ms)
✔ R7: Git ignores stores and markers, and Docker contexts exclude caches and local package policies (3.512109ms)
ℹ tests 34
ℹ suites 0
ℹ pass 34
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 139.320062

> backend@0.0.1 test /home/dev/Documents/sites/odc/backend
> jest --runInBand


Test Suites: 87 passed, 87 total
Tests:       964 passed, 964 total
Snapshots:   0 total
Time:        10.989 s, estimated 12 s
Ran all test suites.

> frontend@ test /home/dev/Documents/sites/odc/frontend
> vitest run --passWithNoTests --pool=threads --maxWorkers=2


 RUN  v4.1.10 /home/dev/Documents/sites/odc/frontend


 Test Files  41 passed (41)
      Tests  719 passed (719)
   Start at  16:11:56
   Duration  51.36s (transform 1.37s, setup 3.89s, import 34.31s, tests 37.49s, environment 20.95s)

✅ Tests pasados

→ Lint...

> backend@0.0.1 lint /home/dev/Documents/sites/odc/backend
> eslint "{src,apps,libs,test}/**/*.ts" --fix

✅ Lint sin errores

══════════════════════════════════════════
✅ Todo verde. Listo para trabajar.

  Features: 43/44 completadas | 0 pendientes
```

## Output de las e2e de PostgreSQL

Imagen local `postgres:16-alpine` con `--pull=never`, puerto aleatorio en loopback y base aislada `odc_test`. Exporté `ODC_TEST_DATABASE_URL` para ese contenedor y quité `DATABASE_URL` del entorno de la ejecución. En `backend/`, `COREPACK_ENABLE_NETWORK=0 fnm exec --using v24.24.0 corepack pnpm@10.34.6 exec jest --config ./test/jest-e2e.json --runInBand odc-` terminó con código 0. Las últimas dos líneas corresponden a la parada y eliminación del contenedor con sus volúmenes. Verifiqué su ausencia con `docker ps -a`.

```text
8a12265415de0be543bf5d5778d779f3e73b8e5ca7bba504d2df341c5a80fefe 127.0.0.1:32770
127.0.0.1:5432 - no response
127.0.0.1:5432 - no response
127.0.0.1:5432 - accepting connections

Test Suites: 7 passed, 7 total
Tests:       76 passed, 76 total
Snapshots:   0 total
Time:        7.327 s
Ran all test suites matching odc-.
8a12265415de0be543bf5d5778d779f3e73b8e5ca7bba504d2df341c5a80fefe
8a12265415de0be543bf5d5778d779f3e73b8e5ca7bba504d2df341c5a80fefe
```

## Segunda revisión (2026-12-18)

**RECHAZADO por R5 y R6.** Si Administración rechaza la orden durante un reintento, el diálogo puede quedar abierto sin forma de volver al editor. La feature 44 permanece en `in_progress`. Revisé `origin/main..921509b` en `feat/odc-quotation-attachments`, incluidos los tres informes y los cambios desde `95540a8`.

### Checklist C2–C6

- [x] **C2.** Solo la 44 está en curso. Las 43 finalizadas tienen al menos una referencia a un archivo de pruebas existente. `current.md` registra la sesión y el relevo de fix1. `history.md` conserva las sesiones cerradas, incluido el cierre de backend. La integración sigue abierta.
- [x] **C3.** Dominio sin imports de infraestructura y contratos puros. Aplicación autoriza, reutiliza la visibilidad de `GetOdcUseCase` y consume interfaces de persistencia y almacenamiento. Infraestructura implementa los puertos, las transacciones, el parser y la traducción HTTP. La migración 042 es transaccional.
- [x] **C4.** Verifiqué los R-id en los grupos y casos de las suites HTTP, PostgreSQL, formulario y detalle. Los 15 commits de prueba solo cambian pruebas y los 12 `feat` no las modifican. Se mantienen los ciclos iniciales de la tabla anterior. La observación 3 documenta la excepción.
- [x] **C5.** Las siete filas vinculan requisitos, pruebas existentes y commits del rango. Ninguna está pendiente. Los 12 `feat` incluyen alcance, descripción y R-id. Ver observación 4 para el registro inicial tardío.
- [x] **C6.** `requirements.md` tiene `status: approved` y marca del 2026-11-13 confirmada por Alexis en la primera revisión. El único cambio, `e1c9d20`, modificó estado y casilla antes de la primera prueba. R1–R7 permanecen intactos.

### Respuesta a las observaciones

1. **Parcialmente resuelta, bloqueante.** El caso de cinco archivos en `odc-form.test.tsx:1111` comprueba éxito, error de validación, respuesta incierta, conflicto y omisión. Conserva los resultados hasta «Ver orden» y repite únicamente el archivo incierto con su mismo UUID y contenido. El caso termina con una respuesta 201 y la orden todavía en PENDIENTE_ADMIN.

   Reproduje otra secuencia en memoria con React, JSDOM, el `QuotationEditor` y el diálogo reales, una API simulada y un padre que conserva el editor por ID en los dos estados editables, como `odc-form.tsx:729–740`. A pierde la respuesta, B recibe 409 y el GET devuelve PENDIENTE_ADMIN. El reintento de A conserva su UUID y recibe 409. Administración rechaza la orden entre ese POST y el GET de reconciliación, que ya devuelve RECHAZADA. Tras pulsar «Ver orden» dos veces, el padre mostraba RECHAZADA y el diálogo seguía abierto, sin selector ni botón de reintento. Esta transición está permitida en `purchase-order.entity.ts:121–122`.

   En `odc-quotations.tsx:194–206` se guarda la orden editable en `closedOrder` y el 409 pierde la marca de incertidumbre. La condición de la línea 266 oculta el reintento. Las líneas 281–310 mantienen el diálogo abierto y ambas vías de cierre solo llaman a `onChange`. Como RECHAZADA permite editar y el ID permanece igual, el componente sigue montado. Para aprobar debe comprobarse que, en esta secuencia, el usuario puede cerrar el resumen, volver a editar la rechazada y resolver la operación sin duplicarla ni perder los resultados. Recargar descarta el archivo y su clave.

2. **Resuelta.** `UploadQuotationUseCase.execute` comprueba existencia, rol DIRECTOR_OPS y autoría antes de consultar la confirmación. Fuera de BORRADOR/RECHAZADA solo ejecuta la lectura de `findConfirmed`. El cruce exige ticket asociado de cotización, asociación vigente, ODC, creador, operación y huella de nombre saneado, MIME y bytes. Solo devuelve `{id, name}`. La prueba de `odc-quotations.e2e-spec.ts:319–389` distingue dos homónimas tras perder la respuesta y enviar desde otra conexión. Verifica 403 para otro usuario o rol, 409 para operación nueva, pendiente, retirada o con otros bytes, y estabilidad de orden, tickets y cargas. Las escrituras siguen condicionadas por creador, versión y estado en la transacción. Lista y DTO proyectan solo los campos públicos y la descarga valida visibilidad y pertenencia antes de redirigir.

3. **Excepción histórica de C4, sin bloqueo.** El caso de respuesta perdida ya estaba en `7194fe8` antes de `33369f2`. El diff de `ce3e716` cambia la conexión del doble de prueba y conserva las aserciones. El requisito tuvo prueba previa. Ambos ciclos de fix1 también comenzaron con pruebas separadas, según la tabla siguiente.

4. **Excepción histórica de C5, sin bloqueo.** `23282f6` y `a2ea2ae` agruparon el registro inicial, incumpliendo la actualización por ciclo de `docs/verification.md`. La matriz permite reconstruir cada requisito y fix1 registró cada verde en el commit inmediatamente siguiente. Considero cumplido el criterio final de trazabilidad sin reescribir el historial.

| Ciclo verificado | Prueba | Implementación | Matriz |
|---|---|---|---|
| R5 en PostgreSQL | `615e15e` | `2e30a69` | `0610cf7` |
| R5 y R6 en formulario | `efd65d5` | `cc97ed7` | `e6f0c27` |

### Verificación independiente

- `fnm exec --using v24.24.0 ./init.sh` terminó con código 0. Builds de backend y frontend verdes, 34/34 pruebas de herramientas, 964/964 de backend en 87 suites y 719/719 de frontend en 41 archivos. Lint sin errores.
- En `backend/`, `COREPACK_ENABLE_NETWORK=0 fnm exec --using v24.24.0 corepack pnpm@10.34.6 exec jest --config ./test/jest-e2e.json --runInBand odc-` terminó con código 0. Pasaron 77/77 pruebas en 7/7 suites en 6,826 s, incluidas migración, rollback, concurrencia y recuperación. Almacenamiento simulado.
- Usé la imagen local `postgres:16-alpine` con `--pull=never`, sin `DATABASE_URL` en el proceso de Jest y con `ODC_TEST_DATABASE_URL` dirigida a `odc_test` en `127.0.0.1:32772`. Detuve y eliminé el contenedor propio `d9f289689f8b` con sus volúmenes y confirmé su ausencia.

**Veredicto: RECHAZADO.** El único bloqueo es el diálogo que impide continuar en RECHAZADA después del segundo 409.

## Tercera revisión (2026-12-18)

Revisé `origin/main..e0cb644` en `feat/odc-quotation-attachments`, con foco en `c337c09..HEAD` y el informe de fix2.

### Checklist C2–C6

- [x] **C2.** La 44 era la única en curso. Las 43 anteriores tienen referencias a pruebas existentes. `current.md` describe la sesión y el relevo de fix2, e `history.md` conserva los cierres anteriores. Al aprobar queda solo el cambio de estado de la 44, con 44 finalizadas y ninguna en curso.
- [x] **C3.** El dominio mantiene contratos puros y dependencias internas. Los casos de uso aplican autorización y usan puertos de persistencia y almacenamiento. HTTP y TypeORM implementan el transporte y las transacciones. Fix2 solo modifica el editor en producción.
- [x] **C4.** R1–R7 aparecen en grupos o casos de prueba. En el rango completo los 16 commits de prueba solo tocan pruebas y los 13 de implementación no las tocan. En fix2, `be52563` añade el caso R5/R6 en `odc-form.test.tsx:1111` antes de `a6e8b7a`, que solo cambia `odc-quotations.tsx`. Se mantiene la excepción histórica de la observación 3.
- [x] **C5.** Comprobé los nombres de pruebas, archivos y hashes de las siete filas contra el árbol y el historial. Ninguna fila pendiente. Los 13 mensajes de implementación incluyen alcance y R-id. `7776e47` registra R5/R6 inmediatamente después del cambio y `e0cb644` documenta el relevo. Se mantiene la excepción histórica de la observación 4.
- [x] **C6.** `status: approved` y casilla del 2026-11-13 confirmada por Alexis. `e1c9d20` solo cambió el estado y la marca antes de las pruebas. El texto de R1–R7 sigue intacto.

### Observación 1 de la segunda revisión, resuelta

Repetí la secuencia en memoria con React, JSDOM, el editor, el diálogo y `canEditOdc` reales, una API simulada y un padre que conserva el editor por ID mientras sea editable. En `c337c09`, A perdió la respuesta, B recibió 409 y el GET devolvió PENDIENTE_ADMIN. El reintento de A recibió otro 409 y el GET devolvió RECHAZADA. Tras dos pulsaciones de «Ver orden», el padre mostraba RECHAZADA y el diálogo seguía abierto sin selector ni reintento.

En HEAD, `dismiss` limpia `summaryOrder` y entrega la última orden al padre. El segundo 409 conserva la incertidumbre de A. Tanto Escape como «Ver orden» cerraron el resumen al primer intento y dejaron el selector habilitado en RECHAZADA. A conservó el mismo objeto File y UUID en sus tres envíos. B se envió una sola vez y mantuvo su aviso. La confirmación dejó un único enlace y retiró el reintento de A. La prueba nueva comprueba además la secuencia de siete solicitudes con el formulario real y la lista que ya contiene A.

Pasaron 14/14 ensayos, siete por cada vía de cierre. Además del caso original, probé un 409 intermedio en PRESUPUESTO_APROBADO, salida desde RECHAZADA y vuelta a ella, retorno simulado a BORRADOR, paso de nuevo a no editable, confirmación en el resumen aún no editable y cierre directo en PENDIENTE_ADMIN. Probé listas con y sin A. En estados no editables no apareció el selector. Al cerrar en esos estados se desmonta el editor y termina la conservación local del lote.

El resumen solo permite repetir operaciones inciertas. `UploadQuotationUseCase` exige DIRECTOR_OPS y autoría. Fuera de BORRADOR/RECHAZADA solo consulta `findConfirmed` y devuelve la asociación vigente de la misma operación y huella o responde 409. No reserva ni sube archivos en esa rama. La escritura transaccional sigue comprobando creador, estado y versión. No encontré una vía nueva para adjuntar fuera de los estados permitidos.

### Verificación independiente

- `fnm exec --using v24.24.0 ./init.sh` terminó con código 0 tras añadir el directorio de fnm al PATH. Builds verdes, 34/34 pruebas de herramientas, 964/964 de backend en 87 suites y 720/720 de frontend en 41 archivos. Lint sin errores.
- `git diff --name-only c337c09..HEAD -- backend/` no devolvió archivos. No correspondía repetir las e2e de PostgreSQL en esta ronda.

**Veredicto: APROBADO.** El bloqueo de R5/R6 quedó resuelto. Feature 44 marcada como `done`.
