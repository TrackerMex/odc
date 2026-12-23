# review: redesign-layout-shell
Fecha: 2026-12-23
Veredicto: APROBADO

Alcance: feature 47, rama `feat/redesign-layout-shell`, rango `d1dd990..dba168e`.

No hay hallazgos bloqueantes en el trabajo del implementer. La aprobación cubre R1 a
R15 y la parte de R16 que corresponde a un agente (acta y capturas).

**Condición pendiente de cierre, ajena a los defectos:** el veredicto humano de R16
sigue PENDIENTE (`progress/verify_redesign-layout-shell.md:102-112`). La feature no
puede pasar a `done` hasta que una persona lo escriba. Esta revisión no lo sustituye.

## Checklist C2 — Estado coherente
- [x] Solo una feature `in_progress` en `feature_list.json` (47)
- [x] `progress/current.md` describe la sesión activa

## Checklist C3 — Arquitectura
- [x] `domain/` no importa nada de `infrastructure/` (el rango no toca `backend/`)
- [x] Repositorios en `domain/` son interfaces puras (sin cambios)
- [x] `application/` depende de interfaces, no de implementaciones (sin cambios)
- [x] `infrastructure/` no contiene lógica de negocio (sin cambios)
- [x] `main..HEAD` no modifica backend, `package.json`, lockfiles ni rutas; no borra archivos

## Checklist C4 — TDD
- [x] R1 a R13, R15 y R16 tienen al menos una prueba que los nombra; R14 es la suite existente, como prevé `tasks.md`
- [x] El historial muestra test → feat en cada requisito con código propio
- [x] Los 14 commits en rojo de R1 a R9, R11 a R13, R15 y R16 fallan por el motivo de su requisito. Se ejecutaron todos en un worktree propio
- [x] R10 (e2e) falla en 5 de 5 anchos en `d10f715`, antes de la implementación: `text-overflow` es `clip` y se espera `ellipsis`
- [x] Las e2e de R3, R8 y R9 fallan contra `d1dd990` y pasan en HEAD

Se introdujeron además siete defectos en una copia, para comprobar que las pruebas los
detectan. Fallaron en seis: contador sin `month: 'all'`, sin descarte de respuestas
tardías y sin escucha de foco; drawer que no se cierra al navegar; `Textarea`
deshabilitado sin relleno; número de notificaciones en blanco. El séptimo pasa
inadvertido (hallazgo 4).

## Checklist C5 — Trazabilidad
- [x] `specs/redesign-layout-shell/traceability.md` sin filas "pendiente"
- [x] Los hashes citados existen en la rama y corresponden a su requisito
- [x] Commits con formato correcto

R14 figura «sin commit propio», como prevé `tasks.md`. R16 declara pendiente el
veredicto humano, y es correcto que lo haga.

## Checklist C6 — Spec aprobada
- [x] `requirements.md` con `status: approved`
- [x] Casilla "Aprobado por humano" marcada con fecha 2026-12-23 (D1 a D6)
- [x] Ningún requisito cambió después de la aprobación

## Comportamiento verificado

Navegador: Chromium headless contra un stack propio con datos ficticios.

| Tema | Resultado |
|---|---|
| Contador, valor (R4) | Coincide con el `total` del backend para todos los meses: operaciones 5, administración 7, dirección general 1, con la descripción en singular |
| Contador, mutación (R4) | Guardar un borrador real lo lleva de 5 a 6 sin recargar |
| Contador, carrera y fallo (R5) | Una respuesta lenta anterior no pisa a la más reciente. Un 500 al recuperar el foco retira el número y la descripción, sin alerta |
| Contador, desmontaje (R5) | Leído en `app-sidebar.tsx:61-65`: invalida la petición abierta y retira ambos listeners |
| Permisos (R2, R6) | «Nueva orden» y «Crear nueva orden» solo aparecen para `DIRECTOR_OPS` |
| Foco y teclado (R8, R9) | Orden de tabulación y foco visible correctos. Escape devuelve el foco. En el teléfono el foco queda dentro del drawer, y tocar fuera lo cierra y devuelve el foco al botón |
| Truncado (R10) | Sin scroll horizontal a 320, 375, 768, 1024 y 1440 px; el título cede antes que los controles |
| Controles (R11 a R13) | Borde en reposo 3.46 claro y 3.75 oscuro; inválido 6.87 y 7.47; foco 18.42 y 15.22. Deshabilitado: borde de 3.20 o más, texto 4.94 y 6.14, opacidad 1. Coincide con el acta |
| Formularios existentes | Los consumidores de `Input`, `Select` y `Textarea` solo ajustan tamaño y disposición; ninguno anula borde, relleno u opacidad |
| Enmiendas | Registradas en las specs anteriores. La única aserción existente retirada es la que permite R14 (`frontend-foundation` R11, en `app-layout.test.tsx`) |

Guías locales de `modern-web-guidance` (navegación, drawer, truncado, iconos, color,
formularios y accesibilidad): sin incumplimientos bloqueantes. El drawer usa el `Sheet`
existente de Base UI en lugar de `<dialog>` nativo, por lo que no ofrece cierre por
deslizamiento; la spec no lo pide. No se ejecutó `npx modern-web-guidance`.

### E2e

| Spec | HEAD | `d1dd990` |
|---|---|---|
| `redesign-layout-shell` | 8 de 8 | R3, R8 y R9 fallan, como se espera |
| `login`, `responsive-375` | 3 de 3 | no ejecutado |
| `dashboard-template` | ops y admin pasan; dg falló una vez y pasó 4 de 4 al repetir (hallazgo 6) | dg 4 de 4 |
| `executive-workspace` | 1 pasa, 1 falla | mismo resultado (hallazgo 5) |

### Lint y tipos del frontend

- ESLint: 28 errores y 8 avisos en HEAD y en `main`, idénticos por archivo y regla.
- `tsc --noEmit`: 16 errores en HEAD y en `main`.

## Desviaciones declaradas por el implementer

| Desviación | Decisión |
|---|---|
| «Mis t…» a 768 px con el sidebar abierto | Aceptable: es el orden que fija R10. El texto completo sigue en el DOM y en el encabezado de la página. Queda a juicio de la persona en R16 |
| Paso (3) de R16 sin marcar en `tasks.md` | Correcto: depende del veredicto humano |
| E2e de R3, R8 y R9 posteriores a la implementación (`c2257f7`) | Aceptable: sus pruebas unitarias dieron el rojo antes, y las e2e fallan contra `d1dd990` |
| `d10f715` corrige la prueba de R10 después de su rojo | Aceptable: es anterior a la implementación y la prueba corregida también falla sin ella |
| Casos que ya pasaban dentro de commits en rojo | Aceptable: cada commit contiene fallos propios de su requisito |
| `executive-workspace.spec.ts:126` falla | Aceptable: es previo a la feature (hallazgo 5) |
| «Limpiar filtros» recortado a 768 px | Aceptable: es previo a la feature. El implementer no lo había comparado; aquí se comprobó (hallazgo 3) |

## Observaciones

Ningún hallazgo bloquea.

1. `frontend/src/components/layout/app-layout.tsx:45` — R8, R10. No bloquea. El enlace
   «TrackerMex» de la ubicación ahora aparece desde 1024 px; antes, desde 768 px. A
   768 px desaparece y aun así el título de `DIRECTOR_OPS` se trunca. Conviene que la
   persona lo mire al dar el veredicto de R16.
2. `frontend/src/components/nav-user.tsx:60` — R7. No bloquea. `roleCopy[...]` se lee
   con una conversión de tipo y sin alternativa: un rol nuevo del backend haría fallar
   la barra. Con los tres roles actuales no ocurre.
3. `frontend/src/components/odc/executive-task-table.tsx:215` — ajeno a R1 a R16. No
   bloquea. A 768 px «Limpiar filtros» queda fuera de la tarjeta y no se alcanza con el
   puntero. Ocurre igual en `d1dd990` (borde derecho en 924 px, frente a 923 px en HEAD;
   la tarjeta termina en 733 px). Merece una tarea propia.
4. `frontend/src/components/layout/app-layout.test.tsx:480` — R5. No bloquea. La prueba
   de desmontaje sigue pasando si se quita la invalidación (`latest = -1`), porque React
   19 ignora en silencio la actualización tardía. El código cumple; la prueba solo cubre
   la retirada de los listeners y la ausencia de errores.
5. `frontend/e2e/executive-workspace.spec.ts:126` — ajeno a R1 a R16. No bloquea. Busca
   la etiqueta «Precio unitario (MXN) *», que cambió en `21344d1`. Falla igual en
   `d1dd990`.
6. `frontend/e2e/dashboard-template.spec.ts:65` — R14. No bloquea. El caso dg falló una
   vez en HEAD (barra en y=11, la posición sin desplazar) y pasó en las 4 repeticiones.
   La posición de la barra al desplazar la página es idéntica en HEAD y en `d1dd990`,
   en los tres roles y cinco anchos. Se trata como intermitencia; no se aisló su causa.
   Esta spec necesita además órdenes pagadas en la base.
7. `specs/redesign-layout-shell/tasks.md:3` y los frontmatter de `design.md` y
   `traceability.md` — C6. No bloquea. Dicen `status: draft`, igual que en otras specs
   del repo; el gate es el de `requirements.md`.

### No verificado

- Veredicto humano de R16.
- Otros navegadores, un teléfono físico, lector de pantalla y zoom del navegador.

El contenedor, los servidores y los worktrees creados para esta revisión se eliminaron.
Los demás contenedores del servidor siguen en ejecución.

## Output de ./init.sh

Ejecutado en `dba168e`; duró 2 min 59 s. Extracto con los totales de cada etapa:

```
scripts:   pass 34, fail 0
backend:   Test Suites: 87 passed, 87 total / Tests: 964 passed, 964 total
frontend:  Test Files 41 passed (41) / Tests 1006 passed (1006)

⚠️  Feature en progreso: redesign-layout-shell
✅ Tests pasados
✅ Lint sin errores
✅ Todo verde. Listo para trabajar.
  Features: 45/48 completadas | 2 pendientes
exit 0
```
