---
feature: "redesign-layout-shell"
status: draft        # draft | approved
tags: [harness, spec, frontend, design-system, layout, accessibility, redesign]
---

# Diseño — [[redesign-layout-shell]]

> Decisiones técnicas para cumplir [[requirements]]. Sin código.

## Decisiones técnicas

### Shell (R1)

- El contenedor de 24 px del mockup se arma con las dos piezas que ya existen:
  `sidebar-inner` redondea las esquinas izquierdas y `SidebarInset` las derechas, con
  una sola línea entre ambas. El envoltorio `.odc-app-shell` recibe `bg-canvas`.
- No se envuelve todo en un contenedor con `overflow-hidden`: rompería la barra
  `sticky`, y `overflow-clip` ocultaría un desbordamiento que R10 debe detectar.
- La barra redondea su esquina superior derecha para seguir a `SidebarInset`. En
  teléfono no hay margen, borde exterior ni radio.
- `--canvas` contra `--background` da 1.16:1 en claro y 1.05:1 en oscuro, así que el
  borde es necesario para separar las piezas.
- La regla `.odc-app-shell [data-slot='sidebar-inner']` de `styles.css` pasa de
  `--card` a `--sidebar`.

### Navegación (R2, R3)

- El menú se envuelve en `<nav aria-label="Navegación principal">`, distinto de
  «Ubicación actual».
- El estado activo sigue saliendo de `isActive`. Cambian solo las clases:
  `sidebar-accent` en lugar de `sidebar-primary`.
- `--sidebar-accent` contra `--sidebar` da 1.12:1 en claro y 1.32:1 en oscuro. Por eso
  el fondo no basta y se añaden peso 500 y `aria-current`. No se usa
  `--muted-foreground` sobre el ítem activo: da 4.39:1 en claro.

### Contador (R4, R5)

- Un efecto en `AppSidebar` llama a `getExecutiveTasks`. Repite el patrón de
  `notification-center.tsx` (montaje, foco y `ODC_MUTATED_EVENT`), sin su intervalo.
- `month: 'all'` es obligatorio: sin él, el backend usa el mes en curso.
- El número usa `SidebarMenuBadge`, hermano del enlace y con `aria-hidden`. La
  descripción es un texto oculto enlazado con `aria-describedby`; así el nombre
  accesible no cambia.
- Si una actualización falla, se retira el número anterior: un dato viejo sin aviso
  engaña más que su ausencia.
- Un 401 sigue el camino existente de `apiFetch`, que expira la sesión.

### Barra superior (R6, R7, R8)

- `AppHeader` recibe `user` desde `AppLayout`.
- «Nueva orden» es un `Link` con los estilos de `Button` variante `default`. El
  `aria-label` contiene el texto visible (WCAG 2.5.3).
- `NavUser` se mueve, no se duplica. Su disparador deja `SidebarMenuButton`, cuyos
  estilos dependen del estado colapsado del sidebar, y usa `Button` `ghost`.
- En teléfono el nombre y el rol quedan como texto solo para lectores de pantalla, no
  eliminados, y así forman el nombre accesible.
- Los nombres de rol ya existen como `roleCopy` en `executive-dashboard.tsx`. La
  constante se mueve a `lib/roles.ts` y ese archivo la importa. Importarla desde el
  dashboard cargaría las gráficas en todas las rutas.
- El número de notificaciones cambia `text-white` por `text-background`: 6.36:1 en
  claro y 8.21:1 en oscuro.

### Teléfono (R9, R10)

- Se conserva `Sheet`, que ya resuelve foco, Escape, fondo y restauración.
- Cada enlace del sidebar llama a `setOpenMobile(false)` al activarse.
- En 375 px, cinco controles de 44 px dejan unos 65 px para el título en
  Operaciones. El título se recorta; el encabezado de cada página lo muestra completo.
  R16 confirma si el resultado es aceptable.

### Controles compartidos (R11, R12, R13)

Contraste calculado con los tokens actuales de `styles.css`:

| Borde | `--card` / `--popover` claro | `--background` / `--sidebar` claro | `--card` / `--popover` oscuro | `--background` / `--sidebar` oscuro |
|---|---|---|---|---|
| `--input` | 3.46 | 3.20 | 3.75 | 4.12 |
| `--input` con `opacity-50` | 1.74 | 1.69 | 1.89 | 1.92 |
| `--destructive` | 6.87 | 6.36 | 7.47 | 8.21 |
| `--destructive` al 50% | 2.53 | 2.47 | 2.83 | 2.89 |
| `--ring` | 18.42 | 17.04 | 15.21 | 16.72 |

- Contra `--muted`, `--input` da 3.20:1 en claro y 3.41:1 en oscuro, así que el
  relleno de deshabilitado cumple R12.
- El fondo en reposo es transparente: el control toma la superficie que lo contiene.
- Quitar `bg-input/50` también corrige el placeholder, que pasa de 3.07:1 a 5.34:1
  sobre `--card` en claro.
- Con foco e inválido a la vez manda el borde de foco y el anillo `--destructive`
  mantiene la diferencia. Hace falta una clase explícita para la combinación: no se
  puede depender del orden en que Tailwind emite `focus-visible` y `aria-invalid`.
- El cambio vive en los primitivos. Los formularios que los consumen no se editan.

## Archivos afectados

| Capa | Archivo | Cambio |
|---|---|---|
| Layout | `frontend/src/components/layout/app-layout.tsx` | Lienzo, contenedor, acción, usuario y recorte del título |
| Layout | `frontend/src/components/layout/app-sidebar.tsx` | Marca, landmark, estado activo, contador, cierre en teléfono y sin pie |
| Layout | `frontend/src/components/layout/notification-center.tsx` | Color del número |
| Componente | `frontend/src/components/nav-user.tsx` | Disparador para la barra y rol legible |
| Lib | `frontend/src/lib/roles.ts` (nuevo) | Nombres de rol, movidos |
| Componente | `frontend/src/components/odc/executive-dashboard.tsx` | Solo el import de los nombres de rol |
| Primitivos | `frontend/src/components/ui/{input,select,textarea}.tsx` | Contorno y estados |
| Primitivos | `frontend/src/components/ui/sidebar.tsx` | `SidebarInput` y textos en español del diálogo |
| Estilos | `frontend/src/styles.css` | Superficie de `sidebar-inner` |
| Pruebas | `app-layout.test.tsx`, `primitives.tokens.test.tsx`, `styles.tokens.test.ts`, `frontend/e2e/redesign-layout-shell.spec.ts` (nuevo) | Ver [[tasks]] |
| Documentación | `DESIGN.md`, `design-system/odc/MASTER.md`, specs enmendadas | R15 y enmiendas |

Backend, contratos de API, rutas y dependencias: sin cambios.

## Guías modern-web-guidance aplicadas

Se leyeron directamente en `.claude/skills/modern-web-guidance/guides/`. No se ejecutó
el CLI, que requiere aprobación humana.

| Guía | Recomendación | Decisión que motivó |
|---|---|---|
| `accessibility/accessibility.md` | Nombre distinto para cada `nav`; `aria-describedby` para descripciones; foco visible | R2, R4, R8 |
| `ui-components/navbar.md` | Enlaces en orden de tabulación, sin `role="menu"`; `aria-current="page"` sin depender solo del color | R2, R3 |
| `ui-components/navigation-drawer.md` | Diálogo con nombre, botón de cierre, Escape y restauración del foco | R9 |
| `ui-atoms/single-line-overflow.md` | Texto completo en el DOM y `min-inline-size: 0` en flex | R10 |
| `ui-atoms/icons.md` | Iconos decorativos con `aria-hidden` | R6 |
| `user-experience/form-factor-adaptation.md` | 44×44 px táctiles, reflujo a 320 px, sin `overflow-x: hidden` global | R10 |
| `visual-design/color.md` | 3:1 en límites de componentes y estados | R3, R11, R12, R13 |
| `forms/forms.md` y `forms/brand-consistent-forms.md` | Bordes de control con contraste suficiente | R11 |

No aplicadas: el gesto de deslizar de `navigation-drawer.md`, porque `Sheet` ya cubre el
caso; el último elemento como enlace de `breadcrumbs.md`, porque una prueba congela el
`span`; y `toolbar.md`, que no corresponde a un encabezado de sitio.

## Alternativas descartadas

- **Contar con `actionableTotal` del Resumen ejecutivo.** Es el mismo número, pero ese
  endpoint ejecuta seis consultas en cada actualización.
- **Endpoint de conteo.** Cambia el backend por un ahorro de hasta 10 filas. Conviene
  si el contador llega a pesar en producción.
- **Contador dentro del enlace.** Cambiaría el nombre accesible y rompería las pruebas.
- **Usuario en la barra y en el sidebar.** Duplica un control y rompe las pruebas que
  exigen un único nombre visible.
- **Oscurecer `--input`.** Ya cumple 3:1; el problema era el borde transparente.
