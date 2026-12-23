# Design System Master — ODC

> **LOGIC:** Al construir una página, revisa primero `design-system/odc/pages/<page>.md`.
> Si existe, sus reglas **sobrescriben** este Master. Si no, sigue este archivo.

---

**Project:** ODC — sistema interno de órdenes de compra
**Category (products.csv):** Invoice & Billing Tool (row 105)
**Design Dials:** Variance 3/10 (Centered/Minimal) · Motion 3/10 (Subtle) · Density 8/10 (Dense/Dashboard)
**Stack:** React 19 + TanStack Start/Router + Tailwind v4 + shadcn/ui sobre `@base-ui/react`
**Fuente única de verdad.** `/DESIGN.md` queda subordinado: se mantiene sincronizado con
este archivo únicamente porque la skill `impeccable` lo lee automáticamente
(`scripts/context.mjs`). Si discrepan, **gana este archivo**. Ver §9 para el registro de
qué se enmendó y por qué.

## Procedencia de las recomendaciones

| Sección | Origen | Estado |
|---|---|---|
| Colores | `colors.csv` → "Invoice & Billing Tool" | Match directo de la DB |
| Estilo | `products.csv` row 105 → Minimalism + Flat Design / Swiss Modernism 2.0 / Accessible & Ethical | Match directo de la DB |
| Typography | `typography.csv` → "Minimal Swiss" (Inter/Inter) | Match de la DB, **sustituye** al pairing Fira que devolvió `--design-system` |
| Spacing | dial `--density 8` | Generado |
| UX rules | `ux-guidelines.csv` | Match directo |
| Stack rules | `stacks/shadcn.csv`, `stacks/react.csv` | Match directo |
| Motion | **defaults propios del proyecto**, no la DB | El preset GSAP de `--motion 3` se descarta (ver §Motion) |

> El bloque `STYLE` de `--design-system` devolvió "Exaggerated Minimalism" (Best For:
> *fashion, portfolios, luxury, editorial*) y el `PATTERN` devolvió una landing page de
> ventas, con tres queries distintas. Es un misruteo del ranker, no una recomendación
> aplicable a una app interna. Se descarta y se usa la fila de producto, que es
> autoritativa. Registrado aquí para que nadie lo "restaure" pensando que se perdió.

---

## 1. Color

Paleta monocroma cálida (rediseño 2026, feature 46 `redesign-theme-tokens`): tinta casi
negra sobre neutros cálidos con hue ≈106.5 y saturación `s = C/L ≤ 0.02`. El color queda
reservado a los estados de la orden y a las señales (`--destructive`, `--accent-action`,
`--inverse-positive`, `--inverse-negative`). Los valores `oklch` son los que se escriben en
`frontend/src/styles.css`; los hex son la referencia del rediseño en claro y la
equivalencia aproximada en oscuro. Fuente normativa:
`specs/redesign-theme-tokens/requirements.md` §"Tabla normativa de valores".

### Tokens semánticos y roles

| Token | Claro (hex) | `:root` | Oscuro (≈hex) | `.dark` | Rol |
|---|---|---|---|---|---|
| `--canvas` | `#E6E6E4` | `oklch(0.9244 0.0027 106.45)` | `#0B0B0B` | `oklch(0.1496 0 0)` | Lienzo detrás del contenedor de la app |
| `--background` | `#F6F6F5` | `oklch(0.9729 0.0013 106.42)` | `#121211` | `oklch(0.1818 0.0020 106.60)` | Fondo de app |
| `--foreground` | `#141414` | `oklch(0.1913 0 0)` | `#F2F2F0` | `oklch(0.9606 0.0027 106.45)` | Texto principal (tinta) |
| `--card` / `--popover` | `#FFFFFF` | `oklch(1 0 0)` | `#1C1C1B` | `oklch(0.2261 0.0019 106.55)` | Tarjeta y popover (contrasta con el fondo) |
| `--card-foreground` / `--popover-foreground` | `#141414` | `oklch(0.1913 0 0)` | `#F2F2F0` | `oklch(0.9606 0.0027 106.45)` | Texto sobre tarjeta |
| `--primary` | `#141414` | `oklch(0.1913 0 0)` | `#F2F2F0` | `oklch(0.9606 0.0027 106.45)` | Acción primaria en tinta |
| `--primary-foreground` | `#FFFFFF` | `oklch(1 0 0)` | `#141414` | `oklch(0.1913 0 0)` | Texto sobre primary |
| `--secondary` / `--muted` | `#F6F6F5` | `oklch(0.9729 0.0013 106.42)` | `#242423` | `oklch(0.2599 0.0018 106.53)` | Superficie secundaria neutra |
| `--secondary-foreground` | `#141414` | `oklch(0.1913 0 0)` | `#F2F2F0` | `oklch(0.9606 0.0027 106.45)` | Texto sobre secondary |
| `--muted-foreground` | `#6B6B69` | `oklch(0.5272 0.0031 106.50)` | `#A3A3A0` | `oklch(0.7146 0.0043 106.51)` | Metadatos, ayudas |
| `--accent` | `#E9E9E6` | `oklch(0.9332 0.0040 106.48)` | `#2B2B2A` | `oklch(0.2887 0.0018 106.51)` | Hover y selección neutra |
| `--accent-foreground` | `#141414` | `oklch(0.1913 0 0)` | `#F2F2F0` | `oklch(0.9606 0.0027 106.45)` | Texto sobre accent |
| `--accent-action` | `#1A6638` | `oklch(0.4526 0.1042 152.37)` | `#58D484` | `oklch(0.7800 0.1600 152.37)` | **Solo** confirmación de pago/cierre. Mismo verde que "Completada" (D3) |
| `--accent-action-foreground` | `#FFFFFF` | `oklch(1 0 0)` | `#141414` | `oklch(0.1913 0 0)` | Texto sobre accent-action |
| `--destructive` | `#AE231B` | `oklch(0.4894 0.1760 28.84)` | `#FF8A80` | `oklch(0.7594 0.1435 26.08)` | Rechazo, error, alerta. Mismo rojo que "Rechazada" (D4) |
| `--border` | `#ECECE9` | `oklch(0.9422 0.0040 106.48)` | `#2E2E2D` | `oklch(0.3008 0.0018 106.51)` | Separadores decorativos |
| `--input` | `#8A8A87` | `oklch(0.6325 0.0044 106.53)` | `#767674` | `oklch(0.5652 0.0030 106.50)` | Borde de controles, ≥ 3:1 siempre (D6) |
| `--ring` | `#141414` | `oklch(0.1913 0 0)` | `#F2F2F0` | `oklch(0.9606 0.0027 106.45)` | Anillo de foco (alias de primary) |
| `--sidebar` | `#F6F6F5` | `oklch(0.9729 0.0013 106.42)` | `#121211` | `oklch(0.1818 0.0020 106.60)` | Fondo del sidebar |
| `--sidebar-foreground` / `--sidebar-accent-foreground` | `#141414` | `oklch(0.1913 0 0)` | `#F2F2F0` | `oklch(0.9606 0.0027 106.45)` | Texto del sidebar |
| `--sidebar-primary` / `--sidebar-ring` | `#141414` | `oklch(0.1913 0 0)` | `#F2F2F0` | `oklch(0.9606 0.0027 106.45)` | Acción y foco del sidebar |
| `--sidebar-primary-foreground` | `#FFFFFF` | `oklch(1 0 0)` | `#141414` | `oklch(0.1913 0 0)` | Texto sobre sidebar-primary |
| `--sidebar-accent` | `#E9E9E6` | `oklch(0.9332 0.0040 106.48)` | `#2B2B2A` | `oklch(0.2887 0.0018 106.51)` | Hover e ítem activo del sidebar |
| `--sidebar-border` | `#ECECE9` | `oklch(0.9422 0.0040 106.48)` | `#2E2E2D` | `oklch(0.3008 0.0018 106.51)` | Separadores del sidebar |

`--chart-1..5` no cambian: ya eran acromáticos y cumplen la regla monocroma.

**`--input` frente al rediseño.** El `#E6E6E3` del rediseño da 1.25:1 sobre blanco. Se usa
el mismo gris cálido oscurecido hasta superar 3:1 donde se apoya un control (decisión D6):

| `--input` sobre | Claro (`#8A8A87`) | Oscuro (`#767674`) |
|---|---|---|
| `--card` / `--popover` | 3.46 | 3.75 |
| `--background` / `--sidebar` | 3.20 | 4.12 |
| `--secondary` / `--muted` | 3.20 | 3.41 |

Con `prefers-contrast: more`, `--border` y `--sidebar-border` toman el valor de `--input`
de su tema, así que los separadores decorativos también llegan a 3:1.

### Superficie inversa (roles nuevos)

Bloques oscuros dentro de la página clara (resumen, KPIs destacados). En oscuro la
superficie inversa queda **por encima** de la tarjeta, delimitada por `--inverse-border`.

| Token | Claro (hex) | `:root` | Oscuro (≈hex) | `.dark` | Rol |
|---|---|---|---|---|---|
| `--inverse` | `#1A1A1A` | `oklch(0.2178 0 0)` | `#262625` | `oklch(0.2682 0.0018 106.52)` | Superficie del bloque inverso |
| `--inverse-foreground` | `#FFFFFF` | `oklch(1 0 0)` | `#F2F2F0` | `oklch(0.9606 0.0027 106.45)` | Texto principal del bloque |
| `--inverse-muted-foreground` | `#A9A9A6` | `oklch(0.7339 0.0043 106.50)` | `#A9A9A6` | `oklch(0.7339 0.0043 106.50)` | Metadatos del bloque |
| `--inverse-tile` | `#242424` | `oklch(0.2603 0 0)` | `#30302E` | `oklch(0.3085 0.0035 106.60)` | Tile dentro del bloque |
| `--inverse-border` | `#333332` | `oklch(0.3207 0.0017 106.50)` | `#3D3D3B` | `oklch(0.3593 0.0034 106.57)` | Borde del bloque y sus tiles |
| `--inverse-positive` | `#5BD48A` | `oklch(0.7823 0.1524 153.91)` | `#5BD48A` | `oklch(0.7823 0.1524 153.91)` | Delta positivo sobre inverso |
| `--inverse-negative` | `#FF8A80` | `oklch(0.7594 0.1435 26.08)` | `#FF8A80` | `oklch(0.7594 0.1435 26.08)` | Delta negativo o alerta sobre inverso |

**Inverted Ledger Rule (se mantiene).** El tema oscuro conserva los mismos roles; solo
invierte la lightness. Orden en `.dark`: `--canvas` < `--background` < `--card` <
`--secondary` < `--accent` < `--border` < `--input`, y `--card` < `--inverse` <
`--inverse-tile` < `--inverse-border`. `--primary`, `--ring`, `--sidebar-primary` y
`--sidebar-ring` valen lo mismo que `--foreground`.

### Pares de estado de ODC

Los nombres de token y las clases `bg-status-<estado>-surface text-status-<estado>` de
`odc-status-badge.tsx` no cambian. El umbral exigido es 4.5:1.

| Estado (etiqueta) | Token | Texto claro | Superficie clara | Contraste claro | `.dark` texto | `.dark` superficie | Contraste oscuro |
|---|---|---|---|---|---|---|---|
| Borrador | `draft` | `#4A4A48` `oklch(0.4084 0.0033 106.54)` | `#EFEFED` `oklch(0.9516 0.0027 106.45)` | 7.72 | `oklch(0.8200 0.0040 106.54)` | `oklch(0.2900 0.0040 106.54)` | 8.08 |
| Pendiente de Administración | `pending` | `#844600` `oklch(0.4611 0.1096 58.64)` | `#FFF0D9` `oklch(0.9610 0.0343 78.68)` | 6.55 | `oklch(0.8200 0.1100 58.64)` | `oklch(0.2900 0.0500 58.64)` | 7.98 |
| Presupuesto aprobado | `budget` | `#2445A3` `oklch(0.4259 0.1570 265.42)` | `#E5ECFF` `oklch(0.9435 0.0267 269.67)` | 7.24 | `oklch(0.8200 0.0890 265.42)` | `oklch(0.2900 0.0500 265.42)` | 8.08 |
| Lista para comprar | `approved` | `#4A35AE` `oklch(0.4315 0.1822 283.64)` | `#ECE8FF` `oklch(0.9410 0.0310 293.78)` | 7.28 | `oklch(0.8200 0.0930 283.64)` | `oklch(0.2900 0.0500 283.64)` | 8.03 |
| Pago registrado | `paid` | `#13586E` `oklch(0.4300 0.0739 224.58)` | `#E0F2F6` `oklch(0.9490 0.0198 212.54)` | 6.87 | `oklch(0.8200 0.0740 224.58)` | `oklch(0.2900 0.0500 224.58)` | 8.14 |
| Pendiente de factura | `evidence` | `#933608` `oklch(0.4599 0.1354 41.34)` | `#FCE9DA` `oklch(0.9452 0.0288 60.77)` | 6.42 | `oklch(0.8200 0.1050 41.34)` | `oklch(0.2900 0.0500 41.34)` | 7.95 |
| Completada | `done` | `#1A6638` `oklch(0.4526 0.1042 152.37)` | `#E1F3E6` `oklch(0.9472 0.0257 154.47)` | 6.05 | `oklch(0.8200 0.1040 152.37)` | `oklch(0.2900 0.0500 152.37)` | 8.25 |
| Rechazada | `rejected` | `#AE231B` `oklch(0.4894 0.1760 28.84)` | `#FDE6E3` `oklch(0.9427 0.0256 26.53)` | 5.76 | `oklch(0.8200 0.1010 28.84)` | `oklch(0.2900 0.0500 28.84)` | 7.93 |

Regla del modo oscuro para estados: texto a `L = 0.82` y superficie a `L = 0.29`, ambos
con el hue del texto claro. El chroma del texto es el del claro o el máximo que admite
sRGB a `L = 0.82`, el menor de los dos; el de la superficie es `0.05` (`0.004` en `draft`).

**Regla obligatoria (`ux-guidelines.csv`, Charts & Data):** el color nunca comunica solo.
El badge siempre lleva su etiqueta textual y `data-status`. No se introduce ningún
indicador que dependa únicamente del hue.

### Historial de §1

> **Rediseño 2026-11-30 (feature 46, `redesign-theme-tokens`, decisión D1).** Sustituye la
> paleta navy + neutros fríos (`--primary` `#1E3A5F`, `--background` `#F8FAFC`,
> `--foreground` `#0F172A`, estados de la escala Tailwind) por la paleta monocroma de
> arriba. Las enmiendas de 2026-08-10 (`--accent-action` a emerald-700 por contraste) y
> 2026-08-11 (verde compartido por hue en oscuro, feature 24 R7) quedan superadas en sus
> valores, pero su intención se conserva: `--accent-action` y `--status-done` siguen siendo
> **un verde en dos papeles** (mismo valor en claro, mismo hue en oscuro).

---

## 2. Typography

**Pairing:** `Minimal Swiss` — Inter / Inter (`typography.csv`, *Best For: dashboards,
admin panels, enterprise apps*). Inter Variable se importa en `__root.tsx` y es la primera
familia de `--font-sans` (feature 23 R1).

Se **descarta** el pairing Fira Code / Fira Sans que devolvió `--design-system`: exigiría
dos familias nuevas descargadas de Google Fonts, mientras el repo ya tiene
`@fontsource-variable/inter` y `@fontsource-variable/geist` en `package.json`. Geist queda
como opcional para display; no se usa hasta que haya una razón.

**Escala del rediseño 2026 (feature 46 R11).** Declarada en `@theme inline` de
`styles.css`: cada rol genera una utilidad `text-<rol>` que aplica tamaño, line-height,
tracking y peso a la vez. Tamaño en `rem`, line-height sin unidad.

| Utilidad | Tamaño | Line-height | Tracking | Peso | Uso |
|---|---|---|---|---|---|
| `text-kpi` | `2rem` (32px) | `1.1` | `-0.02em` | `600` | Cifras hero (KPIs) |
| `text-display` | `1.75rem` (28px) | `1.15` | `-0.02em` | `600` | Título de página |
| `text-title` | `1rem` (16px) | `1.35` | `-0.01em` | `600` | Título de tarjeta |
| `text-body` | `0.875rem` (14px) | `1.5` | — | — (400) | Cuerpo / UI |
| `text-meta` | `0.75rem` (12px) | `1.4` | — | — (400) | Metadatos |
| `text-label` | `0.6875rem` (11px) | `1.3` | `0.06em` | `500` | Etiqueta en mayúsculas (`uppercase`) |

La etiqueta pasa de 12px / 600 a **11px / 500 / `0.06em`** (decisión D7). Los tokens están
declarados pero los componentes los adoptan en las features 47–49; hasta entonces conviven
con las utilidades `text-sm`/`text-xs` de las primitivas.

**Regla Number-First (se mantiene, ahora explícita para la escala).** Todo uso de
`text-kpi` y todo importe, folio o fecha va con la utilidad nativa de Tailwind
`tabular-nums` (`font-variant-numeric: tabular-nums`). Es el **único** mecanismo de cifras
tabulares: `styles.css` no declara un alias propio. Aplica a la columna de montos del
listado, al total del detalle, a los KPIs y al resumen mensual.

**Historial.** Antes de la feature 46 la escala era Body 14px/1.5/400, Label 12px/600/
`0.06em`, Title 16–20px/600/`-0.01em` y Display 28–30px/600/`-0.02em`, sin tokens. Frente a
`/DESIGN.md` original, display ya había bajado de 2.25rem a 1.875rem (dial de densidad 8) y
el tracking del label de `0.12em` a `0.06em`.

---

## 3. Spacing & density (dial 8/10)

| Token | Valor | Uso |
|---|---|---|
| `--space-xs` | `0.125rem` | Gaps mínimos |
| `--space-sm` | `0.25rem` | Icono ↔ texto |
| `--space-md` | `0.5rem` | Padding estándar, gap entre acciones |
| `--space-lg` | `0.75rem` | Padding de celda, padding de sección compacta |
| `--space-xl` | `1rem` | Padding de tarjeta |
| `--space-2xl` | `1.5rem` | Margen entre secciones |
| `--space-3xl` | `2rem` | Padding de página |

Consistente con la cuadrícula de 0.25rem de `/DESIGN.md`. El padding de tarjeta baja de
`1.25rem` a `1rem`, y la fila de tabla usa `0.5rem 0.75rem`.

**Regla:** ancho de contenido hasta `1400px` o full-width en vistas de datos. Nunca
`max-width: 1200px` centrado con aire a los lados — desperdicia el viewport de una
herramienta de escritorio de uso diario.

---

## 4. Shape & elevation

| Token | Valor | Antes (`/DESIGN.md`) |
|---|---|---|
| `--radius` (control) | `0.375rem` | `1rem` |
| `--radius-card` | `0.625rem` | `24px` |
| `--radius-badge` | `0.25rem` | pill |

Radio de 1rem sobre un control de 2rem de alto produce una cápsula: lectura de app de
consumo. Las herramientas financieras usan esquinas cerradas. Este es uno de los dos
cambios que más mueven la aguja del "se ve genérico".

**Elevación — se conserva la Gentle Layer Rule de `/DESIGN.md`.** Una sombra señala una
capa de trabajo, no decora:

- Tarjeta: `shadow-xs` + `border` de 1px. Nada más.
- Popover / dropdown: `shadow-md`.
- Dialog: `shadow-xl` + backdrop negro 30% con blur.
- **Prohibido:** `translateY` en hover de tarjeta, `cursor:pointer` en tarjetas no
  clicables, y la escalada de sombra en hover que propone el MASTER autogenerado.
  Una tabla de 40 filas que levita al pasar el ratón es ruido, no feedback.

Separación estructural: `border` de 1px o cambio tonal. Sin bordes gruesos ni oscuros.

---

## 5. Motion (dial 3/10 — Subtle)

**Se descarta el preset GSAP + ScrollTrigger.** Razones: la app ya tiene view transitions
y keyframes propios en `styles.css` (`odc-route-enter`, `odc-filter-settle`) que cubren
exactamente el tier "Subtle"; ScrollTrigger es para revelar secciones de landing al hacer
scroll, patrón que no existe en esta UI; y añade una dependencia con plugin registrado
globalmente para un efecto de 12px de desplazamiento.

Vocabulario que sí aplica:

| Interacción | Duración | Easing |
|---|---|---|
| Hover / focus de control | 150ms | `ease-out` |
| Cambio de estado de badge | 150ms | `ease-out` (ya implementado) |
| Entrada de dialog / sheet | 200ms fade + zoom | `cubic-bezier(0.16, 1, 0.3, 1)` |
| Transición de ruta | 220ms | `cubic-bezier(0.16, 1, 0.3, 1)` (ya implementado) |
| Salida | 120ms | `ease-out` — la salida siempre más rápida que la entrada |

`prefers-reduced-motion: reduce` desactiva todo. Ya está implementado en `styles.css:201`;
cualquier animación nueva se añade a ese bloque.

---

## 6. Componentes

### Botones

- Alto `2rem` (`h-8`), padding lateral `0.75rem`, radio `0.375rem`, peso 500.
- **Primary:** superficie `--primary` (navy), texto `--primary-foreground`.
- **Confirm:** variante nueva sobre `--accent-action` (verde). **Solo** para "Registrar
  pago" y "Completar orden". Un CTA verde en cada pantalla destruye su significado.
- **Destructive:** `--destructive`, para rechazar.
- **Outline / Ghost:** borde `--border` sobre `--background`; ghost sin superficie hasta hover.
- **Foco:** `ring-[3px] ring-ring/30`, visible siempre. Nunca `outline-none` sin sustituto.
- Área táctil mínima 44×44px en móvil: usar padding, no altura del control.

### Shell

- Dos piezas sobre `--canvas`: sidebar de 232px (`--sidebar`) y área de trabajo
  (`--background`), con borde de 1px y esquinas exteriores `rounded-container`. Bajo
  768px el área de trabajo ocupa toda la pantalla.
- **Sidebar:** marca sobre `--sidebar-primary` con `rounded-tile` y `shadow-mark`. El
  ítem activo usa `--sidebar-accent`, peso 500 y `aria-current="page"`. «Mis tareas»
  lleva el contador de pendientes; sin dato o con cero no muestra número.
- **Barra superior:** fija y opaca, 64px (58px bajo 768px). Orden: alternar navegación,
  ubicación, «Nueva orden» (solo Operaciones), notificaciones, tema y usuario con rol.
  El título de ubicación se recorta antes de mover los controles.
- **Teléfono:** el sidebar es un diálogo modal cerrado por defecto que se cierra al
  navegar; controles de 44×44px.

### Tabla de datos

`stacks/shadcn.csv` (severity High/Medium):

- Estructura semántica obligatoria: `Table > TableHeader > TableRow > TableHead` +
  `TableBody`. Nada de `div` en grid simulando tabla.
- Wrapper `overflow-x-auto` para no romper el layout en móvil.
- Header sticky, fila de `2.25rem`, zebra **no** — usar `border-b` de 1px. El zebra en
  neutros fríos se lee sucio.
- Alineación: texto a la izquierda, **importes y fechas a la derecha con `tabular-nums`**.
- Estado vacío con mensaje accionable, nunca un hueco en blanco.
- `key={odc.id}`, nunca el índice.
- Virtualización solo si una vista supera 100 filas renderizadas; hoy hay paginación, así
  que no aplica todavía.

### Formularios

`ux-guidelines.csv`:

- Borde de 1px en `--input`, que mantiene 3:1 en reposo y deshabilitado; con foco pasa a
  `--ring` y con error a `--destructive`, sin atenuar. Fondo transparente.
- Deshabilitado: relleno `--muted` y texto `--muted-foreground`, nunca opacidad sobre el
  control completo.
- Label visible siempre. Placeholder nunca sustituye al label.
- Validación en `blur`, no solo en submit.
- Error junto al campo, con `role="alert"`, no solo un borde rojo ni un resumen arriba.
- Foco al primer campo con error al fallar el submit.
- Divulgación progresiva: los campos opcionales van en una sección colapsable.

### Badges de estado

Sin borde, peso 500, radio `0.25rem`, `text-xs`, par token texto/superficie de §1.
Es una etiqueta informativa, nunca un control.

### Diálogos

Superficie popover, radio `0.625rem`, padding `1.25rem`, `shadow-xl`, backdrop 30% + blur.
Toda acción irreversible (rechazar, completar) pasa por diálogo con confirmación explícita.

### Iconos

Lucide, ya instalado, tamaño 16px en controles densos y 20px en navegación. Trazo
uniforme. **Sin emojis como iconos.** Todo botón solo-icono lleva `aria-label`.

> La consulta a `icons.csv` devolvió recomendaciones de Phosphor. Se ignora la librería
> (Lucide ya está en el proyecto y cubre el set); se conserva el criterio: estilo outline,
> 20px, un solo set.

---

## 7. Gráficas (resumen mensual)

De `charts.csv`:

- **Serie temporal de gasto → Line Chart** (grade AA). No usar con menos de 4 puntos:
  con 1–3 meses, stat cards. Diferenciar series por estilo de línea además de por color.
- **Desglose por categoría/proveedor → barras horizontales ordenadas**, no dona. Sunburst
  y treemap son grade C y exigen tabla alternativa obligatoria; no valen el coste aquí.
- Toda gráfica lleva leyenda, tooltip y **tabla de datos equivalente** — que además ya es
  lo que se exporta a PDF.
- No añadir una librería de charts para una sola vista: barras horizontales se resuelven
  con divs y `width: %`. Un Line Chart sí justificaría Recharts, decidir cuando exista
  el requisito.

---

## 8. Anti-patrones

Prohibido en este proyecto:

- ❌ Emojis como iconos
- ❌ Gradientes, fondos ilustrativos, efectos 3D, sombras difusas
- ❌ Hover que desplaza el layout (`translateY`, `scale` en tarjetas o filas)
- ❌ `cursor: pointer` en elementos no interactivos
- ❌ Texto por debajo de 12px, o gris sobre gris con menos de 4.5:1
- ❌ Hex crudo en componentes — siempre token semántico
- ❌ Verde de acento fuera de pago/cierre
- ❌ Cambios de estado instantáneos (0ms) o foco invisible
- ❌ `z-[9999]`; usar la escala 10/20/30/50
- ❌ Tabla ancha sin `overflow-x-auto`

---

## 9. Conflictos resueltos contra `/DESIGN.md`

Los conflictos están **aplicados** en `/DESIGN.md` (frontmatter y cuerpo) para que
ninguna herramienta que lo parsee reciba reglas contradictorias. La columna "`/DESIGN.md`"
recoge lo que decía **antes** de cada sincronización.

| # | `/DESIGN.md` (antes) | ui-ux-pro-max | Resolución |
|---|---|---|---|
| 1 | Status-Only Color Rule: cero acentos de marca | Navy primary + verde pagado | Enmendada → Two-Color Rule (2026-08); **sustituida** por la Monochrome Rule (feature 46, abajo) |
| 2 | Radio control `1rem`, card `24px` | 8px / 12px | Control `0.375rem`, card `0.625rem` |
| 3 | Padding de tarjeta `1.25rem` | 24px | `1rem` (dial de densidad 8) |
| 4 | Display `2.25rem`, label tracking `0.12em` | — | Display `1.875rem`, tracking `0.06em`; con la feature 46, escala `text-*` de §2 (display `1.75rem`, label 11px/500) |
| 5 | `card` = `background` (ambos blancos) | Card blanco sobre fondo `#F8FAFC` | Card blanco sobre fondo cálido `#F6F6F5` (feature 46) |
| 6 | Gentle Layer Rule (sombra = capa) | Hover con sombra + `translateY` | **Gana `/DESIGN.md`** |
| 7 | Inverted Ledger Rule (dark = mismos roles) | — | Se mantiene |

**Monochrome Rule (sustituye a la Two-Color Rule; feature 46 R7, decisión D1).** La
interfaz habla en tinta: todo token neutro —fondos, superficies, texto, bordes, `--primary`
y `--ring`— cumple `s = C/L ≤ 0.02`, con un gris cálido de hue ≈106.5. El color queda
reservado a dos usos con significado:

- los **hues de estado** (`--status-*`), que dicen en qué punto del ciclo está una orden;
- las **señales**: `--destructive` (rechazo, error, alerta), `--accent-action` (solo
  confirmación de pago/cierre), `--inverse-positive` e `--inverse-negative` (deltas sobre
  bloques inversos).

Cualquier otro color está prohibido, igual que los gradientes decorativos. La acción
primaria ya no se distingue por hue sino por **masa**: superficie en tinta sólida
(`--primary`) frente a superficies neutras claras. La intención original de la
Status-Only Color Rule —que nada compita con los estados operativos— se conserva y se
refuerza, porque desaparece la única voz cromática que no era de estado.

La comprobación automática vive en `frontend/src/styles.tokens.test.ts` (describe
"redesign-theme-tokens R7"). El techo `0.2126` de la feature 24 sigue congelado como
constante; con `--primary` acromático, su suelo del 85% se vuelve trivial (ver la tabla
de enmiendas de `specs/ui-dark-mode-chroma/requirements.md`).

---

## 10. Pre-delivery checklist

- [ ] Contraste ≥ 4.5:1 en light y dark, incluidos los 8 pares de estado
- [ ] Foco visible en todo elemento interactivo (`ring-[3px]`)
- [ ] Navegación completa por teclado; orden de tabulación coherente
- [ ] `aria-label` en todo botón solo-icono; errores con `role="alert"`
- [ ] `prefers-reduced-motion` respetado en toda animación nueva
- [ ] Responsive verificado en 375 / 768 / 1024 / 1440
- [ ] Sin scroll horizontal; tablas envueltas en `overflow-x-auto`
- [ ] Sin emojis como iconos; un solo set (Lucide)
- [ ] Cero hex crudos en componentes
- [ ] Transiciones 150–300ms en hover y foco
- [ ] `pnpm test` y `pnpm build` en verde

---

## 11. Tokens del rediseño 2026

La feature 46 (`redesign-theme-tokens`) declara en `frontend/src/styles.css` estos tokens
para que las features 47–49 los adopten. El shell (feature 47, `redesign-layout-shell`) ya
usa tres de ellos; `shadow-block` sigue sin uso hasta las features 48–49. No
sustituyen a los de §4, que siguen vigentes sin cambios (decisión D2): el redondeo del
rediseño para controles, tarjetas y chips se decide en 47–49.

| Token | Utilidad | Valor | Uso |
|---|---|---|---|
| `--radius-container` | `rounded-container` | `1.5rem` (24px) | Vigente: contenedor principal de la app sobre `--canvas` |
| `--radius-tile` | `rounded-tile` | `0.875rem` (14px) | Vigente en la marca; previsto en tiles internos (KPIs, tiles del bloque inverso) |
| `shadow-block` (`--shadow-block: var(--elevation-block)`) | `shadow-block` | claro `0 12px 30px rgb(0 0 0 / 0.12)`; oscuro `0 12px 30px rgb(0 0 0 / 0.4)` | Previsto: solo bloques inversos |
| `shadow-mark` (`--shadow-mark: var(--elevation-mark)`) | `shadow-mark` | claro `0 4px 10px rgb(0 0 0 / 0.18)`; oscuro `0 4px 10px rgb(0 0 0 / 0.4)` | Vigente: solo la marca / logotipo |

Estas sombras no contradicen la Gentle Layer Rule de §4: señalan una capa (el bloque
inverso) o un objeto de marca, nunca un hover. `forced-colors` las descarta, así que una
sombra nunca es la única frontera de una superficie; el bloque inverso conserva
`--inverse-border`. Las escalas `text-*` de §2 y los colores de §1 sí son vigentes desde
ya, aunque su adopción en componentes también llega en 47–49.
