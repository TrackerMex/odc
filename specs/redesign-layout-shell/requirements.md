---
feature: "redesign-layout-shell"
status: approved     # draft | approved
tags: [harness, spec, frontend, design-system, layout, accessibility, redesign]
---

# Requisitos — [[redesign-layout-shell]]

> Notación EARS. Cada requisito tiene id único R<n>, inmutable una vez aprobado.
> Ver [[design]] para las decisiones técnicas y [[../../docs/architecture|architecture]]
> para las reglas de arquitectura que la implementación debe respetar.

Origen: feature 47 de `feature_list.json` (P2, depende de 46). Referencia visual:
`docs/design/redesign-2026.md` y `docs/design/redesign-2026/mis-tareas.html` (solo
markup y estilos; sus datos son ficticios y no son requisitos).

**Shell**: `AppLayout`, `AppSidebar`, `NavUser` y la barra superior (`<header>`).
**Teléfono**: ancho menor de 768 px, el corte que ya usa `hooks/use-mobile.ts`.
**Controles compartidos**: `Input`, `SelectTrigger`, `Textarea` y `SidebarInput`.

## Cobertura de los criterios de aceptación

| Criterio de la feature 47 | Requisitos |
|---|---|
| 1. Sidebar con marca, navegación por rol, `aria-current` y contador | R1, R2, R3, R4, R5 |
| 2. Barra superior con «Nueva orden», usuario con rol y teclado | R6, R7, R8 |
| 3. Sidebar colapsable en teléfono y sin scroll horizontal | R9, R10 |
| 4. Rutas y pruebas existentes en verde | R14 |
| 5. Contorno ≥3:1 en los controles compartidos | R11, R12, R13 |

## Decisiones que requieren respuesta humana

**Resueltas el 2026-12-23:** el humano aceptó las seis recomendaciones. Los requisitos
ya estaban redactados según ellas.

- **D1. Qué cuenta el contador de «Mis tareas» (R4).** No hace falta API nueva:
  `GET /api/odcs/executive-dashboard/tasks` ya devuelve `total` filtrado por el rol
  de la sesión, y el frontend ya tiene `getExecutiveTasks`.
  - (a) Todas las tareas accionables (`month=all`).
  - (b) Solo las del mes en curso. Coincide con lo que `/tasks` muestra al abrir,
    pero oculta los pendientes de meses anteriores.
  - (c) Endpoint nuevo solo de conteo. Exige cambiar el backend.
  - **Recomendación: (a).** Consecuencia: el número puede ser mayor que el total de
    `/tasks`, que abre filtrada por el mes en curso. El texto accesible lo aclara
    («en todos los meses»). Costo: cada consulta trae hasta 10 filas que no se usan.
- **D2. Dónde vive «Nueva orden» (R6).**
  - (a) En la barra superior y también en el sidebar, como el mockup.
  - (b) Solo en la barra superior. Quita un destino de la navegación por rol y obliga
    a enmendar `frontend/e2e/dashboard-template.spec.ts` (línea 167).
  - **Recomendación: (a).** El enlace de la barra se llama «Crear nueva orden» para
    los lectores de pantalla y muestra «Nueva orden», así que las pruebas que buscan
    un único enlace «Nueva orden» no cambian.
- **D3. Dónde vive el usuario (R7).** El criterio 2 lo pide en la barra superior; el
  mockup de «Mis tareas» lo dibuja al pie del sidebar.
  - (a) Solo en la barra superior.
  - (b) Solo al pie del sidebar, como hoy. No cumple el criterio 2.
  - **Recomendación: (a)**, con una sola instancia: el pie del sidebar desaparece.
- **D4. Texto del rol (R7).** Hoy se muestra el código interno (`DIRECTOR_OPS`) y una
  prueba lo congela.
  - (a) Nombre legible: «Operaciones», «Administración», «Dirección General», los
    mismos textos que ya usa el Resumen ejecutivo.
  - (b) Conservar el código interno y no tocar la prueba.
  - **Recomendación: (a).** Es la única enmienda a una prueba existente del layout y
    una excepción expresa al criterio 4; ver «Enmiendas a specs anteriores».
- **D5. Contorno de los controles deshabilitados (R12).** WCAG 1.4.11 exime a los
  controles inactivos, pero el criterio 5 no hace esa excepción. Hoy `opacity-50`
  dejaría el contorno entre 1.69:1 y 1.92:1.
  - (a) Contorno completo, con relleno `--muted` y texto atenuado.
  - (b) Conservar `opacity-50` y acogerse a la excepción.
  - **Recomendación: (a).**
- **D6. Contraste del número de notificaciones (R8).** Defecto previo: el texto blanco
  sobre `--destructive` da 2.28:1 en modo oscuro.
  - (a) Corregirlo aquí, porque el componente está en la barra superior.
  - (b) Registrarlo como feature aparte.
  - **Recomendación: (a).** Es un cambio de una clase.

## Requisitos funcionales

### Sidebar

- **R1 — Marca y superficie.** WHEN un usuario autenticado abre cualquier ruta del
  shell THE SYSTEM SHALL mostrar en el sidebar la marca «ODC» sobre
  `--sidebar-primary` con `rounded-tile` y `shadow-mark`, y las dos piezas del shell
  (sidebar y área de trabajo) sobre `--canvas`, con borde visible y las esquinas
  exteriores en `rounded-container`. El interior del sidebar SHALL usar `--sidebar`
  en lugar de `--card`, y el área de trabajo SHALL usar `--background`.

- **R2 — Navegación por rol.** THE SYSTEM SHALL presentar los enlaces del sidebar
  dentro de un landmark `navigation` llamado «Navegación principal», con los mismos
  destinos y permisos que hoy:

  | Enlace | Ruta | Roles |
  |---|---|---|
  | Resumen ejecutivo | `/` | los tres |
  | Mis tareas | `/tasks` | los tres |
  | Nueva orden | `/odcs/new` | `DIRECTOR_OPS` |
  | Resumen mensual | `/monthly-summary` | `DIRECTOR_OPS` |

- **R3 — Ítem activo.** WHILE la ruta actual corresponde a un enlace del sidebar THE
  SYSTEM SHALL marcar solo ese enlace con `aria-current="page"` y distinguirlo con
  fondo `--sidebar-accent`, texto `--sidebar-accent-foreground` y peso 500. El par de
  texto y fondo SHALL alcanzar 4.5:1 en ambos temas.

- **R4 — Contador de tareas.** WHEN el shell se monta, la ventana recupera el foco o
  se emite `ODC_MUTATED_EVENT` THE SYSTEM SHALL consultar
  `getExecutiveTasks(1, { month: 'all' })` y mostrar su `total` junto a «Mis tareas».
  - El nombre accesible del enlace SHALL seguir siendo exactamente «Mis tareas». La
    cantidad se expone como descripción: «1 tarea pendiente en todos los meses» o
    «N tareas pendientes en todos los meses».
  - Por encima de 99 el número visible SHALL ser «99+» y la descripción SHALL
    conservar la cantidad exacta.
  - WHILE el sidebar está colapsado a iconos el número visible puede ocultarse; la
    descripción SHALL conservarse.

- **R5 — Contador sin dato.** IF la consulta falla, sigue pendiente la primera vez o
  devuelve 0 THEN THE SYSTEM SHALL mostrar «Mis tareas» sin número ni descripción, sin
  mensaje de error y sin bloquear la navegación. IF una respuesta llega después de
  otra más reciente o tras desmontar el shell THEN THE SYSTEM SHALL descartarla.

### Barra superior

- **R6 — Acción «Nueva orden».** WHILE el rol es `DIRECTOR_OPS` THE SYSTEM SHALL
  mostrar en la barra superior un enlace a `/odcs/new` con variante `default`, texto
  visible «Nueva orden», nombre accesible «Crear nueva orden» y transición de vista.
  En teléfono SHALL mostrarse solo el icono, con el mismo nombre accesible. IF el rol
  es otro THEN THE SYSTEM SHALL no renderizar el enlace.

- **R7 — Usuario con rol.** THE SYSTEM SHALL mostrar en la barra superior un único
  menú de usuario con iniciales, nombre completo y rol legible («Operaciones»,
  «Administración» o «Dirección General»), y SHALL conservar en él el correo y
  «Cerrar sesión» con el comportamiento actual. El sidebar SHALL dejar de mostrarlo.
  En teléfono pueden verse solo las iniciales; nombre y rol SHALL seguir en el nombre
  accesible del botón.

- **R8 — Convivencia y teclado.** THE SYSTEM SHALL ofrecer en la barra superior, en
  este orden de tabulación: alternar navegación, ubicación, «Nueva orden» (si
  aplica), notificaciones, tema y usuario.
  - Todos SHALL activarse con teclado y mostrar foco visible. Los menús de
    notificaciones y usuario SHALL cerrarse con Escape y devolver el foco a su botón.
  - El centro de notificaciones y el selector de tema SHALL conservar su
    comportamiento actual.
  - El número de notificaciones sin leer SHALL alcanzar 4.5:1 en ambos temas.

### Teléfono

- **R9 — Sidebar colapsable.** WHILE el ancho es de teléfono THE SYSTEM SHALL
  presentar el sidebar como diálogo modal cerrado por defecto, que se abre con
  «Alternar navegación».
  - El diálogo SHALL tener nombre y descripción accesibles en español.
  - WHEN se abre, el foco SHALL entrar al diálogo. WHEN se cierra con Escape, con
    «Cerrar navegación» o pulsando fuera, el foco SHALL volver a «Alternar navegación».
  - WHEN se activa un enlace del sidebar THE SYSTEM SHALL cerrar el diálogo y navegar.

- **R10 — Sin scroll horizontal.** WHILE el ancho es de 320, 375, 768, 1024 o
  1440 px THE SYSTEM SHALL mantener `scrollWidth` del documento menor o igual a
  `clientWidth` en las rutas del shell, con el sidebar abierto y cerrado.
  - El título de ubicación SHALL recortarse con puntos suspensivos antes que desplazar
    los controles, y conservar el texto completo en el DOM.
  - En teléfono los controles de la barra y los enlaces del sidebar SHALL medir al
    menos 44×44 px.
  - No SHALL usarse `overflow-x: hidden` ni `clip` en `html`, `body` o el shell para
    ocultar un desbordamiento.

### Controles de formulario compartidos

- **R11 — Contorno en reposo.** THE SYSTEM SHALL dibujar los cuatro controles
  compartidos con borde `--input` a opacidad completa y sin relleno `bg-input/50`. El
  borde SHALL alcanzar 3:1 contra `--card`, `--popover`, `--background` y `--sidebar`,
  en ambos temas. El placeholder SHALL alcanzar 4.5:1 contra esas superficies.

- **R12 — Contorno deshabilitado.** WHILE un control compartido está deshabilitado THE
  SYSTEM SHALL conservar el borde `--input` sin reducir la opacidad del control, y
  distinguir el estado con relleno `--muted`, texto `--muted-foreground` y cursor no
  permitido. El borde SHALL alcanzar 3:1 contra `--muted` y contra las superficies de
  R11, en ambos temas.

- **R13 — Contorno inválido y con foco.** WHILE un control compartido tiene
  `aria-invalid="true"` THE SYSTEM SHALL usar borde `--destructive` a opacidad completa
  en ambos temas (hoy en oscuro va al 50% y da 2.83:1 sobre `--card`). WHILE tiene foco
  visible THE SYSTEM SHALL usar borde `--ring` y conservar el anillo de 3 px. Ambos
  bordes SHALL alcanzar 3:1 contra las superficies de R11. Un control inválido con foco
  SHALL llevar borde `--ring` y anillo `--destructive`, de modo que se distinga tanto
  de uno válido con foco como de uno inválido sin foco.

### Cierre

- **R14 — Contratos existentes.** WHEN se ejecuta la suite completa del frontend THE
  SYSTEM SHALL mantener en verde las pruebas existentes de rutas, layout,
  notificaciones, tema, primitivos y guardarraíles. La única modificación permitida es
  la declarada para `frontend-foundation` R11. Ningún archivo de `backend/`, ninguna
  dependencia y ninguna ruta SHALL cambiar.

- **R15 — Documentación.** THE SYSTEM SHALL describir en `DESIGN.md` y en
  `design-system/odc/MASTER.md` el shell y el contorno de controles que quedan
  vigentes, sin conservar las frases que esta feature deja falsas (relleno de entrada
  al 50%, sidebar de 16rem y tokens del shell «sin uso»).

- **R16 — Verificación en navegador.** WHEN la implementación está completa THE SYSTEM
  SHALL contar con el acta `progress/verify_redesign-layout-shell.md`, con los
  encabezados `## 1. Entorno`, `## 2. Matriz de capturas`, `## 3. Hallazgos` y
  `## 4. Veredicto humano`. La matriz SHALL cubrir los tres roles, 375, 768, 1024 y
  1440 px, y ambos temas, además de los estados de los controles compartidos. El
  veredicto lo escribe una persona.

## Enmiendas a specs anteriores

Aprobar esta spec autoriza estos cambios. El implementer los anota en una tabla
«Enmiendas posteriores a la aprobación» de cada spec afectada.

| Spec y requisito | Qué cambia | Prueba afectada |
|---|---|---|
| `frontend-foundation` R11 | El nombre y el rol pasan del pie del sidebar a la barra superior, y el rol se muestra con nombre legible | `app-layout.test.tsx`, «renders the user fullName and role…»: `getByText(user.role)` pasa a `getByText('Operaciones')` |
| `frontend-dashboard-template` R1 | El usuario y «Cerrar sesión» pasan a la barra superior; el ítem activo usa `--sidebar-accent` en lugar del relleno oscuro de su diseño; se añade «Nueva orden» a la barra | Ninguna |

Siguen vigentes sin cambios:

| Spec y requisito | Qué obliga aquí |
|---|---|
| `frontend-dashboard-template` R1 y R7, resto | Sidebar de 232 px, barra de 64/58 px, permisos por rol, 44×44 px en teléfono, movimiento reducido |
| `executive-workspace-v2` R1 | Barra fija y opaca (`sticky top-0 z-20 bg-card`), por debajo de menús y diálogos |
| `ui-design-tokens` R6, R7 y R8 | Radios base, `rounded-(--radius)`, altura de 2rem y anillo de foco de los controles |
| `redesign-theme-tokens` | Valores de los tokens; esta feature solo los consume |
| `ui-responsive-375` | Su acta es histórica y no se edita |

`ui-copy-es-and-title` dejó fuera de su alcance los textos en inglés de `sidebar.tsx`.
R9 traduce solo el nombre y la descripción del diálogo de navegación.

## Fuera de alcance

- Resumen ejecutivo (feature 48): KPIs, bloque oscuro y tablas del dashboard.
- Mis tareas y Detalle ODC (feature 49): lista, filtros, línea de tiempo y formularios.
- El `<main>` anidado que esas páginas ya renderizan dentro del shell.
- Buscador y «Ayuda» del mockup: no existe función detrás.
- Backend, endpoints, permisos y rutas.
- Actualización periódica del contador: una tarea creada por otra persona aparece al
  recuperar el foco, no en tiempo real.
- `theme-color` y `color-scheme` en `__root.tsx`.
- Cambiar los valores de tokens o de los radios base.
- Otros usos de `bg-input/30` (`field.tsx`, variante `outline` de `button.tsx`).
- El foco de los demás primitivos en modo de colores forzados.

## Aprobación

- [x] Aprobado por humano (fecha: 2026-12-23; aprobada en el chat con las seis recomendaciones, D1 a D6) ← gate obligatorio antes de implementar
