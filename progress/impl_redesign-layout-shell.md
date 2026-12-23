# impl: redesign-layout-shell
Fecha: 2026-12-23 17:16 UTC

Rama `feat/redesign-layout-shell`, sin push. **La feature no se puede cerrar todavía**:
falta el veredicto humano de R16 (sección 4 de `progress/verify_redesign-layout-shell.md`).

## Archivos creados
- `frontend/src/lib/roles.ts` — etiquetas legibles de los roles, extraídas de `executive-dashboard.tsx` para usarlas también en la barra.
- `frontend/e2e/redesign-layout-shell.spec.ts` — pruebas de navegador de R3, R8, R9 y R10.
- `progress/verify_redesign-layout-shell.md` — acta de R16, con el veredicto pendiente.
- `progress/assets/redesign-layout-shell/` — 42 capturas PNG, los datos medidos (`r16-result.json`) y el script que las genera (`r16-capture.cjs`).

## Archivos modificados
- `frontend/src/components/layout/app-layout.tsx` — superficies, «Nueva orden», usuario en la barra y título truncable.
- `frontend/src/components/layout/app-sidebar.tsx` — marca, navegación con nombre, ítem activo, contador de tareas y cierre al navegar en teléfono.
- `frontend/src/components/layout/notification-center.tsx` — color legible del número de no leídas.
- `frontend/src/components/nav-user.tsx` — menú de usuario para la barra, con rol legible.
- `frontend/src/components/odc/executive-dashboard.tsx` — solo importa las etiquetas de rol desde `lib/roles.ts`.
- `frontend/src/components/ui/{input,textarea,select}.tsx` — contorno en reposo, deshabilitado, inválido y con foco.
- `frontend/src/components/ui/sidebar.tsx` — textos en español del diálogo de teléfono y `SidebarInput` sin el relleno anterior.
- `frontend/src/styles.css` — superficie del sidebar.
- `DESIGN.md`, `design-system/odc/MASTER.md` — shell y contornos vigentes. También se corrigió el radio de los menús, que ya estaba mal documentado (0.75rem; el real es 0.625rem).
- `specs/frontend-foundation/requirements.md`, `specs/frontend-dashboard-template/requirements.md` — notas de enmienda.
- Pruebas: `app-layout.test.tsx`, `primitives.tokens.test.tsx`, `styles.tokens.test.ts`, `design-system.guardrails.test.ts`.

## Requisitos cubiertos
- R1: test `app-layout.test.tsx::redesign-layout-shell R1: marca y superficie del shell`; `styles.tokens.test.ts::redesign-layout-shell R1: superficie del sidebar`; commits `fde3c68`, `ef2466c`
- R2: test `app-layout.test.tsx::redesign-layout-shell R2: navegación por rol`; commits `dbe934d`, `1cf8098`
- R3: test `app-layout.test.tsx::redesign-layout-shell R3: ítem activo`; `styles.tokens.test.ts::redesign-layout-shell R3: contraste del ítem activo`; `e2e/redesign-layout-shell.spec.ts::redesign-layout-shell R3: un solo enlace del sidebar activo por ruta`; commits `2798f4a`, `c2257f7`, `a37355b`
- R4: test `app-layout.test.tsx::redesign-layout-shell R4: contador de tareas`; commits `89c8c26`, `3d82aef`
- R5: test `app-layout.test.tsx::redesign-layout-shell R5: contador sin dato`; commits `a11854e`, `5dbc5ae`
- R6: test `app-layout.test.tsx::redesign-layout-shell R6: acción «Nueva orden»`; commits `979f1b0`, `672a7a4`
- R7: test `app-layout.test.tsx::redesign-layout-shell R7: usuario con rol en la barra`; enmienda de `frontend-foundation` R11 en `app-layout.test.tsx::renders the user fullName and role with a logout control, without project/team nav`; commits `e6dc8b5`, `20305b9`, `a855259`
- R8: test `app-layout.test.tsx::redesign-layout-shell R8: convivencia y teclado`; `styles.tokens.test.ts::redesign-layout-shell R8: contraste del número de notificaciones`; `e2e/redesign-layout-shell.spec.ts::redesign-layout-shell R8: la barra se recorre y se opera con teclado`; commits `5a9df66`, `c2257f7`, `e852efc`
- R9: test `app-layout.test.tsx::redesign-layout-shell R9: sidebar en teléfono`; `e2e/redesign-layout-shell.spec.ts::redesign-layout-shell R9: el sidebar del teléfono es un diálogo que devuelve el foco`; commits `08e76cc`, `c2257f7`, `68eb097`
- R10: test `e2e/redesign-layout-shell.spec.ts::redesign-layout-shell R10: sin scroll horizontal a <320, 375, 768, 1024, 1440> px`; commits `4e6ae85`, `d10f715`, `8892b2b`
- R11: test `primitives.tokens.test.tsx::redesign-layout-shell R11: contorno visible en reposo`; `styles.tokens.test.ts::redesign-layout-shell R11: contraste del contorno y del placeholder`; commits `02d81c7`, `381375b`
- R12: test `primitives.tokens.test.tsx::redesign-layout-shell R12: contorno conservado al deshabilitar`; `styles.tokens.test.ts::redesign-layout-shell R12: contraste del control deshabilitado`; commits `3bf8b1c`, `62adb06`
- R13: test `primitives.tokens.test.tsx::redesign-layout-shell R13: contorno inválido y con foco`; `styles.tokens.test.ts::redesign-layout-shell R13: contraste del contorno inválido y con foco`; commits `ac749dc`, `f3ac766`
- R14: Sin prueba nueva, como prevé tasks.md: suite completa de `./init.sh` (964 pruebas de backend, 1006 de frontend y 34 de scripts) y `git diff --name-only main` sin `backend/`, `package.json`, lockfile ni rutas; sin commit propio
- R15: test `design-system.guardrails.test.ts::redesign-layout-shell R15: la documentación describe el shell vigente`; commits `445c719`, `7ba7c59`
- R16: test `design-system.guardrails.test.ts::redesign-layout-shell R16: existe el acta de verificación en navegador`. **El veredicto humano (sección 4 del acta) sigue PENDIENTE**; commits `624484d`, `6f91774`

R16 está cubierto solo en la parte que corresponde al agente: el acta y las capturas
existen; el veredicto no.

## Decisiones de diseño
- `roleCopy` vive en `lib/roles.ts`: el resumen y la barra necesitan las mismas etiquetas, y así no se duplican.
- A 768 px la barra no alcanzaba para título, «Nueva orden» y usuario con el sidebar abierto. El título se trunca, y el prefijo «TrackerMex» y la flecha del menú de usuario aparecen desde 1024 px (el prefijo aparecía desde 768 px).
- El nombre de usuario se trunca en la barra; el menú lo muestra completo.
- La única prueba existente modificada es la enmienda declarada de `frontend-foundation` R11 en `app-layout.test.tsx`.

## Output de build
```
$ ./init.sh   (build de backend y frontend)
✓ built in 4.13s
✓ built in 1.62s
✅ Build exitoso
```

## Output de tests
```
$ ./init.sh   (exit 0)
scripts:   pass 34, fail 0
backend:   Test Suites: 87 passed, 87 total / Tests: 964 passed, 964 total
frontend:  Test Files 41 passed (41) / Tests 1006 passed (1006)
✅ Lint sin errores        (init.sh solo ejecuta el lint del backend)
✅ Todo verde. Listo para trabajar.
```

`eslint` del frontend da 36 problemas (28 errores y 8 avisos). El mismo comando sobre
`d1dd990` da la misma lista, sin altas ni bajas: esta feature no añade ninguno.

Playwright, contra un stack local desechable:

| Spec | Resultado |
|---|---|
| `redesign-layout-shell.spec.ts` | 8 de 8 |
| `login.spec.ts`, `responsive-375.spec.ts` | 3 de 3 |
| `dashboard-template.spec.ts` | 3 de 3, en serie y con órdenes pagadas en la base |
| `executive-workspace.spec.ts` | 1 aprobada y **1 fallida**, que falla igual en `d1dd990` |

## Notas para el reviewer

### Verificado en navegador
Chromium 151 headless: R3, R8, R9 y R10 con pruebas e2e; R16 con capturas de 3 roles,
2 temas y 4 anchos, además de los estados de los controles y su contraste medido.

### No verificado
- El veredicto humano de R16.
- Otros navegadores, un teléfono físico, lector de pantalla y zoom del navegador.

### Requisitos sin rojo completo
- R14: sin rojo por naturaleza; es la suite existente.
- Las pruebas e2e de R3, R8 y R9 (`c2257f7`) se escribieron después de la implementación. El rojo de esos requisitos es el de sus pruebas unitarias.
- Dentro de los commits en rojo hubo casos que ya pasaban: ítem activo único y su contraste (R3); primera carga y cero (R5); ausencia de la acción en otros roles (R6); contenido del menú (R7); orden de tabulación y contraste (R8); apertura, Escape y retorno del foco (R9); contrastes de tokens (R11 a R13) y borde con foco (R13).
- `d10f715` corrige la prueba de R10 después de su rojo: medía `overflow-x` con un diálogo abierto, cuando Base UI bloquea el scroll del `body`.

### Problemas ajenos a esta feature
- `executive-workspace.spec.ts:126` busca «Precio unitario (MXN) *», etiqueta que cambió en `21344d1` (IVA del 16%). No se modificó.
- A 768 px, «Limpiar filtros» de la tarjeta de tareas queda recortado y fuera del alcance del puntero (`executive-task-table.tsx`, sin cambios aquí). No se comprobó si ya ocurría en `d1dd990`.

### Desviaciones y límites
- Los hallazgos abiertos están en la sección 3 del acta. El principal: a 768 px y con el sidebar abierto, DIRECTOR_OPS ve «Mis t…» en la barra. Por eso el paso (3) de R16 sigue sin marcar en `tasks.md`.
- No se ejecutó `npx modern-web-guidance`, porque requiere aprobación humana.
- Las capturas usan datos ficticios. El contenedor, los servidores y la copia de la base creados para la prueba ya se eliminaron.
