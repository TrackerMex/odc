# Verificación en navegador — redesign-layout-shell (feature 47)

> Acta de R16. Las secciones 1 a 3 las completó el implementer (agente) con un
> navegador real y la aplicación corriendo. La sección 4 recoge el veredicto humano
> del 2026-12-23.

## 1. Entorno

| Campo | Valor |
|---|---|
| Fecha | 2026-12-23, de 17:04:53 a 17:06:38 UTC |
| Código | rama `feat/redesign-layout-shell` en `624484d` |
| Entorno | PostgreSQL 17 desechable en Docker; backend Nest y frontend Vite en modo desarrollo en el host, solo en 127.0.0.1, con Node 20.20.2 |
| Navegador | Chromium 151.0.7922.34, dirigido por Playwright 1.62.0, headless, DPR 1 |
| Datos | ficticios y locales: 8 ODC, dos de ellas con pago insertado directamente en la base para que la gráfica del resumen tuviera línea |
| Usuarios | `ops@odc.local` (DIRECTOR_OPS), `admin@odc.local` (ADMINISTRACION) y `dg@odc.local` (DIRECTOR_GENERAL), con sesión por `POST /api/auth/login` |
| Tema | `localStorage['odc-theme']` y recarga. El conmutador se opera en la prueba e2e de R8 |
| Consola | 0 errores durante la sesión |
| Ajustes | se ocultó el botón flotante de las DevTools de TanStack, que solo existe en desarrollo |
| Reproducible | `node progress/assets/redesign-layout-shell/r16-capture.cjs <repo> <urlFrontend> <dirCapturas>`; datos crudos en `progress/assets/redesign-layout-shell/r16-result.json` |

## 2. Matriz de capturas

Todas están en `progress/assets/redesign-layout-shell/`.

### Shell en «Mis tareas» (`/tasks`)

| Rol | Tema | 375 px | 768 px | 1024 px | 1440 px |
|---|---|---|---|---|---|
| DIRECTOR_OPS | claro | `ops-375-light.png` | `ops-768-light.png` | `ops-1024-light.png` | `ops-1440-light.png` |
| DIRECTOR_OPS | oscuro | `ops-375-dark.png` | `ops-768-dark.png` | `ops-1024-dark.png` | `ops-1440-dark.png` |
| ADMINISTRACION | claro | `admin-375-light.png` | `admin-768-light.png` | `admin-1024-light.png` | `admin-1440-light.png` |
| ADMINISTRACION | oscuro | `admin-375-dark.png` | `admin-768-dark.png` | `admin-1024-dark.png` | `admin-1440-dark.png` |
| DIRECTOR_GENERAL | claro | `dg-375-light.png` | `dg-768-light.png` | `dg-1024-light.png` | `dg-1440-light.png` |
| DIRECTOR_GENERAL | oscuro | `dg-375-dark.png` | `dg-768-dark.png` | `dg-1024-dark.png` | `dg-1440-dark.png` |

En las 24 capturas `scrollWidth` es igual a `clientWidth`: ninguna tiene scroll
horizontal de página.

| Estado del shell (DIRECTOR_OPS) | Claro | Oscuro |
|---|---|---|
| Sidebar abierto en teléfono, 375 px | `ops-375-light-sidebar.png` | `ops-375-dark-sidebar.png` |
| Sidebar colapsado, 1440 px | `ops-1440-light-colapsado.png` | `ops-1440-dark-colapsado.png` |
| Menú de usuario abierto, 1440 px | `ops-1440-light-usuario.png` | `ops-1440-dark-usuario.png` |

### Controles compartidos en «Nueva orden» (`/odcs/new`), 1024 px

Los estados inválido y deshabilitado se forzaron con el atributo `aria-invalid` o
`disabled` sobre un control de cada tipo (Cantidad, Descripción y Proveedor). El foco
es real.

| Estado | Claro | Oscuro |
|---|---|---|
| Reposo | `controles-light-reposo.png` | `controles-dark-reposo.png` |
| Foco | `control-light-foco-input.png`, `control-light-foco-textarea.png`, `control-light-foco-select.png` | `control-dark-foco-input.png`, `control-dark-foco-textarea.png`, `control-dark-foco-select.png` |
| Inválido | `controles-light-invalido.png` | `controles-dark-invalido.png` |
| Deshabilitado | `controles-light-deshabilitado.png` | `controles-dark-deshabilitado.png` |

Contraste medido sobre los colores pintados. `Input`, `Textarea` y `Select` dan el
mismo valor en cada estado; el mínimo exigido es 3:1.

| Estado | Tema | Borde | Fuera / dentro | Borde y exterior | Borde e interior |
|---|---|---|---|---|---|
| Reposo | claro | `#8A8A87` | `#FFFFFF` / `#FFFFFF` | 3.46 | 3.46 |
| Reposo | oscuro | `#767674` | `#1C1C1B` / `#1C1C1B` | 3.75 | 3.75 |
| Foco | claro | `#141414` | `#FFFFFF` / `#FFFFFF` | 18.42 | 18.42 |
| Foco | oscuro | `#F2F2F0` | `#1C1C1B` / `#1C1C1B` | 15.22 | 15.22 |
| Inválido | claro | `#AE231B` | `#FFFFFF` / `#FFFFFF` | 6.87 | 6.87 |
| Inválido | oscuro | `#FF8A80` | `#1C1C1B` / `#1C1C1B` | 7.47 | 7.47 |
| Deshabilitado | claro | `#8A8A87` | `#FFFFFF` / `#F6F6F5` | 3.46 | 3.20 |
| Deshabilitado | oscuro | `#767674` | `#1C1C1B` / `#242423` | 3.75 | 3.41 |

## 3. Hallazgos

Corregidos durante la implementación:

1. El título de la barra no se truncaba y a 768 px el botón del sidebar se encimaba
   con «Nueva orden». Corregido en `8892b2b` (R10).

Presentados a la persona que revisa (resolución en la sección 4):

2. **Título truncado a 768 px para DIRECTOR_OPS con el sidebar abierto.** «Mis tareas»
   ocupa 71 px y dispone de 50: se lee «Mis t…». En `/`, «Resumen ejecutivo» dispone
   de 50 de 126 px. Es el orden que pide R10 (truncar antes de mover controles), el
   texto completo sigue en el DOM y el encabezado de la página lo repite. En los demás
   roles y anchos de la matriz el título cabe entero. En `/`, para DIRECTOR_OPS,
   también se trunca a 320 px (40 de 126) y a 375 px (95 de 126).
3. **Nombre de usuario truncado.** «Director de Operaciones» se corta a 768, 1024 y
   1440 px, y «Administración» a 768 px. El menú de usuario muestra el nombre completo.
4. **Filtros recortados a 768 px, fuera del alcance de esta feature.** En la tarjeta
   «Tareas accionables», «Limpiar filtros» queda fuera de la tarjeta (empieza en 804 px
   y la tarjeta termina en 733 px), que además oculta el desborde: no se puede
   alcanzar con el puntero. El origen está en `executive-task-table.tsx`, que esta
   feature no modifica, y el sidebar conserva sus 232 px. No se corrigió.
5. En las capturas de página completa de los controles, el sidebar termina a la altura
   de la ventana porque es fijo. Es un efecto de la captura, no del shell.

No se verificó: otros navegadores, un teléfono físico, lector de pantalla ni zoom del
navegador.

## 4. Veredicto humano

**AFIRMATIVO.** El usuario confirmó las capturas el 2026-12-23 y aceptó los dos
detalles abiertos:

- El título de la barra truncado a 768 px para DIRECTOR_OPS con el sidebar abierto, con
  el enlace «TrackerMex» visible desde 1024 px (hallazgo 2).
- El nombre de usuario truncado en la barra, que el menú muestra completo (hallazgo 3).

El veredicto se dio en el chat de Claude Code y lo transcribió el leader. Los filtros
recortados a 768 px (hallazgo 4) pasan como criterio de aceptación a la feature 49: el
reviewer comprobó que ya ocurrían antes de esta feature.
