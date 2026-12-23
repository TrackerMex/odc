---
name: ODC
description: Sistema interno de órdenes de compra con trazabilidad auditable.
colors:
  canvas: "oklch(0.9244 0.0027 106.45)"
  background: "oklch(0.9729 0.0013 106.42)"
  foreground: "oklch(0.1913 0 0)"
  card: "oklch(1 0 0)"
  primary: "oklch(0.1913 0 0)"
  primary-foreground: "oklch(1 0 0)"
  secondary: "oklch(0.9729 0.0013 106.42)"
  muted: "oklch(0.9729 0.0013 106.42)"
  muted-foreground: "oklch(0.5272 0.0031 106.50)"
  accent: "oklch(0.9332 0.0040 106.48)"
  accent-action: "oklch(0.4526 0.1042 152.37)"
  border: "oklch(0.9422 0.0040 106.48)"
  input: "oklch(0.6325 0.0044 106.53)"
  ring: "oklch(0.1913 0 0)"
  destructive: "oklch(0.4894 0.1760 28.84)"
  sidebar: "oklch(0.9729 0.0013 106.42)"
  inverse: "oklch(0.2178 0 0)"
  inverse-foreground: "oklch(1 0 0)"
  inverse-positive: "oklch(0.7823 0.1524 153.91)"
  inverse-negative: "oklch(0.7594 0.1435 26.08)"
typography:
  kpi:
    fontFamily: "'Inter Variable', ui-sans-serif, system-ui, sans-serif"
    fontSize: "2rem"
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: "-0.02em"
  display:
    fontFamily: "'Inter Variable', ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.75rem"
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: "-0.02em"
  title:
    fontFamily: "'Inter Variable', ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 600
    lineHeight: 1.35
    letterSpacing: "-0.01em"
  body:
    fontFamily: "'Inter Variable', ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
  meta:
    fontFamily: "'Inter Variable', ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: 1.4
  label:
    fontFamily: "'Inter Variable', ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.6875rem"
    fontWeight: 500
    lineHeight: 1.3
    letterSpacing: "0.06em"
rounded:
  base: "0.375rem"
  control: "0.375rem"
  card: "0.625rem"
spacing:
  compact: "0.5rem"
  control-inline: "0.75rem"
  section: "1rem"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    typography: "{typography.body}"
    rounded: "{rounded.control}"
    padding: "0 0.75rem"
    height: "2rem"
  button-outline:
    backgroundColor: "{colors.background}"
    textColor: "{colors.foreground}"
    typography: "{typography.body}"
    rounded: "{rounded.control}"
    padding: "0 0.75rem"
    height: "2rem"
  card-default:
    backgroundColor: "oklch(1 0 0)"
    textColor: "{colors.foreground}"
    rounded: "{rounded.card}"
    padding: "{spacing.section}"
  executive-metric:
    textColor: "{colors.foreground}"
    rounded: "{rounded.card}"
    padding: "1.25rem"
  executive-table:
    textColor: "{colors.foreground}"
    rounded: "{rounded.card}"
    padding: "0"
---

> **DERIVADO — NO EDITAR A MANO.**
> La fuente única de verdad del sistema de diseño de ODC es
> [`design-system/odc/MASTER.md`](design-system/odc/MASTER.md), con sus overrides por
> página en `design-system/odc/pages/`.
>
> Este archivo existe porque la skill `impeccable` lo lee automáticamente
> (`.claude/skills/impeccable/scripts/context.mjs`). Se mantiene sincronizado con MASTER
> para que ninguna herramienta reciba reglas contradictorias. Si MASTER y este archivo
> discrepan, **MASTER gana** y este archivo está desactualizado.
>
> `.impeccable/design.json` es una caché generada de este archivo; queda obsoleta tras
> cada edición y la regenera la propia skill.

# Design System: ODC

## Overview

**Creative North Star: "Panel ejecutivo sobrio"**

ODC presenta el ciclo de compras como una superficie de trabajo serena y verificable. La interfaz prioriza estados, importes, evidencia y decisiones sin la teatralidad de un tablero de consumo: tinta casi negra, neutros cálidos y espacios cortos mantienen el foco en la operación; el color solo aparece cuando significa algo.

La profundidad es contenida, pero tangible. Las tarjetas, diálogos y contenedores se separan con capas suavemente elevadas, anillos finos y sombras discretas; los controles responden con cambios de tono, anillo de foco y desplazamiento mínimo. El resultado debe sentirse táctil y confiable, no ornamental.

**Key Characteristics:**

- Tinta sobre neutros cálidos (monocromo), con hues reservados a estado y señales.
- Densidad compacta para revisar y ejecutar tareas administrativas rápidamente.
- Jerarquía tipográfica clara: etiquetas pequeñas, títulos firmes e importes tabulares.
- Superficies redondeadas y suavemente elevadas que conservan un carácter profesional.

## Colors

La paleta es monocroma: tinta casi negra sobre neutros cálidos de hue ≈106.5, con saturación `C/L ≤ 0.02` en todo token neutro. El color se reserva a los hues de estado, que dicen en qué punto del ciclo está una orden, y a unas pocas señales con significado. Valores completos (claro y oscuro) en `design-system/odc/MASTER.md` §1.

### Primary

- **Tinta** `oklch(0.1913 0 0)` (`#141414`): acción primaria, anillo de foco y texto principal. La acción primaria se distingue por masa (superficie sólida en tinta), no por hue. En tema oscuro el rol se invierte a un neutro claro `#F2F2F0`.

### Accent

- **Verde de liquidación** `oklch(0.4526 0.1042 152.37)` (`#1A6638`): reservado a la confirmación de pago y al cierre de la orden; es el mismo verde que el estado "Completada". No es el color de todos los CTA.

### Secondary

- **Gris de trabajo** `#F6F6F5`: fondos secundarios, controles neutros y estados hover de bajo énfasis (`--accent` `#E9E9E6`).

### Tertiary

- **Rojo de excepción** `oklch(0.4894 0.1760 28.84)` (`#AE231B`): errores, rechazo, alertas y validación fallida; mismo rojo que "Rechazada". Nunca decoración.

### Neutral

- **Lienzo** `#E6E6E4`: fondo detrás del contenedor de la app.
- **Papel operativo** `#F6F6F5` y **tarjeta** `#FFFFFF`: superficie base y fondo de tarjetas en tema claro.
- **Tinta de registro** `#141414`: texto principal, métricas y contraste estructural.
- **Línea de separación** `#ECECE9`: bordes y divisiones de baja prominencia. Los campos usan `--input` `#8A8A87`, que alcanza 3:1 sobre toda superficie donde se apoya un control.
- **Texto de contexto** `#6B6B69`: descripciones, ayudas y metadatos secundarios.

### Inverse

- **Bloque inverso** `#1A1A1A` con tiles `#242424`, borde `#333332`, texto `#FFFFFF` / `#A9A9A6` y deltas `#5BD48A` (positivo) / `#FF8A80` (negativo): resúmenes y KPIs destacados dentro de la página clara.

### Named Rules

**The Monochrome Rule.** La interfaz habla en tinta. Todo token neutro —fondos, superficies, texto, bordes, primario y foco— es un gris cálido con saturación `C/L ≤ 0.02`. El color queda reservado a los hues de estado y a las señales: rojo de excepción, verde de liquidación y los deltas del bloque inverso. Cualquier otro color está prohibido, igual que los gradientes decorativos.

*(Sustituye a la Two-Color Rule —navy institucional + hues de estado—, que a su vez había sustituido a la Status-Only Color Rule original. Motivo del cambio en `design-system/odc/MASTER.md` §9.)*

**The Inverted Ledger Rule.** El modo oscuro conserva los mismos roles semánticos invirtiendo fondo, superficie y texto; no crea una segunda identidad visual.

## Typography

**Display Font:** `Inter Variable` (`@fontsource-variable/inter`)
**Body Font:** `Inter Variable` (`@fontsource-variable/inter`)

**Character:** La tipografía es directa y funcional. Los títulos y cifras pesan lo suficiente para organizar una revisión rápida, mientras que las etiquetas en mayúsculas y los metadatos reducen su presencia sin perder legibilidad.

### Hierarchy

Cada rol es una utilidad `text-<rol>` de Tailwind declarada en `styles.css` (tamaño, line-height, tracking y peso a la vez).

- **KPI** (`text-kpi`: 600, 2rem, 1.1, -0.02em): cifras hero de métricas.
- **Display** (`text-display`: 600, 1.75rem, 1.15, -0.02em): títulos de página.
- **Title** (`text-title`: 600, 1rem, 1.35, -0.01em): títulos de tarjetas, órdenes y diálogos.
- **Body** (`text-body`: 400, 0.875rem, 1.5): lectura de formularios, tablas y contenido operativo.
- **Meta** (`text-meta`: 400, 0.75rem, 1.4): metadatos y ayudas.
- **Label** (`text-label`: 500, 0.6875rem, 1.3, 0.06em, mayúsculas): nombres de métricas, campos y categorías; se reserva para información escaneable.

### Named Rules

**The Number-First Rule.** Todo uso de `text-kpi` y todo importe, folio o fecha usa la utilidad nativa `tabular-nums`, sin alias propio. Importes y cifras operativas pesan medio o semibold.

## Layout

La aplicación usa un shell de dos piezas sobre `--canvas`: sidebar de 232px, colapsable a 3rem, y área de trabajo. Las dos comparten borde de 1px y esquinas exteriores `rounded-container`. Bajo 768px el área de trabajo ocupa toda la pantalla y el sidebar pasa a una hoja lateral de 18rem. El contenido ocupa el ancho restante y mantiene una densidad de aplicación administrativa, no de landing page.

El ritmo parte de una cuadrícula de 0.25rem: controles compactos de 2rem de alto, separaciones de 0.5rem–0.75rem dentro de acciones y 1rem dentro de tarjetas. Las vistas de datos llegan a 1400px o ancho completo; no se centra el contenido en 1200px dejando aire lateral en una herramienta de escritorio de uso diario. Los títulos de página escalan de forma moderada en pantallas pequeñas; las tarjetas y listados conservan su jerarquía sin depender de grandes espacios vacíos.

### Executive workspace — enmienda aprobada #32

El dashboard y Mis tareas extienden el shell Modern existente, según `design-system/odc/pages/dashboard.md`: ambas superficies usan hasta 1400px, padding de 16px/24px/32px y separaciones de 24px. La composición concreta pertenece al brief de superficie, no redefine el layout de otras páginas.

El encabezado autenticado queda fijo al desplazar, opaco, con altura de 58px bajo 768px y 64px desde ese ancho. Los resúmenes laterales adhesivos y el margen de desplazamiento del foco suman 16px a esa altura; los diálogos permanecen por encima. Los controles móviles de este espacio ofrecen áreas visibles de al menos 44×44px. Tablas y gráfica conservan desplazamiento horizontal local accesible por teclado sin ensanchar la página.

## Elevation & Depth

ODC usa capas suavemente elevadas. Las superficies descansan sobre el color de fondo con `shadow-xs` y un borde de 1px; los diálogos aumentan a `shadow-xl` para señalar una decisión que bloquea el flujo. Los bordes y el cambio tonal separan la mayoría de los elementos, así que las sombras nunca son pesadas ni difusas por defecto.

### Shadow Vocabulary

- **Card lift** (`shadow-xs` + borde de 1px): tarjetas, estados de carga y superficies secundarias.
- **Dialog lift** (`shadow-xl` + anillo de primer plano al 5%): diálogos modales y decisiones con foco exclusivo.

### Named Rules

**The Gentle Layer Rule.** Una sombra confirma una capa de trabajo; no se usa para decorar botones, tablas ni cada bloque de contenido.

`shadow-mark` pertenece solo a la marca del sidebar y tiene variante oscura.

*Declarada para el rediseño y todavía sin uso:* `shadow-block` (bloques inversos), también con variante oscura. Ver `design-system/odc/MASTER.md` §11.

## Shapes

Los controles tienen esquinas cerradas y consistentes: botones, campos y áreas de interacción usan una curva de 0.375rem; tarjetas y diálogos llegan a 0.625rem; los badges, a 0.25rem. Un radio amplio sobre un control de 2rem produce una cápsula, lectura de app de consumo que no corresponde a una herramienta financiera. Los bordes son finos y de bajo contraste, a menudo sustituidos por un anillo sutil. Las superficies no usan recortes angulosos ni formas expresivas.

El shell usa dos radios propios: `rounded-container` (1.5rem) en las esquinas exteriores del contenedor de la app y `rounded-tile` (0.875rem) en la marca; este último queda también para los tiles internos del rediseño. Ver `design-system/odc/MASTER.md` §11.

## Components

### Buttons

**Character:** acciones compactas, táctiles y confiables.

- **Shape:** esquinas cerradas (0.375rem), altura predeterminada de 2rem y padding lateral de 0.75rem. Área táctil mínima de 44×44px en móvil, resuelta con padding y no con altura del control.
- **Primary:** tinta sólida con texto invertido; en hover reduce la intensidad de la superficie al 80%.
- **Confirm:** verde de liquidación, exclusivo para registrar pago y completar la orden.
- **Outline / Ghost:** la alternativa visible usa borde de separación y fondo base; la alternativa ghost sólo revela superficie al hover o expansión.
- **Focus / Active:** foco con anillo de 3px al 30% y desplazamiento vertical de 1px al activar; estados deshabilitados al 50% de opacidad.

### Cards / Containers

**Character:** módulos de revisión claramente delimitados, nunca cajas pesadas.

- **Corner Style:** radio de 0.625rem.
- **Background:** blanco puro sobre el fondo cálido de la aplicación; la tarjeta se separa por tono, no solo por borde.
- **Shadow Strategy:** `shadow-xs` y borde de 1px; el borde divisorio interno organiza cabeceras y contenido. Sin elevación ni desplazamiento en hover.
- **Internal Padding:** 1rem por defecto; 0.75rem para la variante compacta.

### Inputs / Fields

**Character:** controles discretos que se vuelven explícitos sólo durante la interacción.

- **Style:** 2rem de alto, fondo transparente, borde de 1px en `--input` (≥ 3:1 en ambos temas) y esquinas de 0.375rem. Lo comparten campo, área de texto y selector.
- **Focus:** el borde toma el color de anillo y aparece un anillo de 3px al 30%.
- **Error / Disabled:** el error usa borde `--destructive` completo y anillo atenuado; el estado deshabilitado conserva el borde, cambia a relleno `--muted` con texto atenuado y bloquea la interacción. No se atenúa el control completo con opacidad.
- **Validación:** en `blur`, no solo al enviar. El mensaje de error va junto al campo y se anuncia con `role="alert"`; nunca un borde rojo sin texto ni un resumen únicamente al inicio del formulario.

### Navigation

**Character:** navegación lateral compacta, utilitaria y adaptable.

- **Style:** sidebar sobre `--sidebar`, etiquetas de 0.75rem y acciones de menú con radio de 0.625rem. La marca va sobre `--sidebar-primary`.
- **State:** hover y activo usan `--sidebar-accent`; el activo añade peso medio y `aria-current="page"`.
- **Contador:** «Mis tareas» muestra las tareas pendientes de todos los meses («99+» como máximo visible). Sin dato o con cero no muestra número.
- **Barra superior:** fija, de 64px (58px bajo 768px), con alternar navegación, ubicación, «Nueva orden» (solo Operaciones), notificaciones, tema y usuario con rol legible. El título de ubicación se recorta antes de mover los controles.
- **Responsive:** en escritorio se colapsa a iconos; bajo 768px es un diálogo modal cerrado por defecto que se cierra al navegar, y la barra muestra solo iconos e iniciales en áreas de 44×44px.

### Status Badges

**Character:** etiquetas de estado informativas, no botones de acento.

- **Style:** badge sin borde, radio de 0.25rem y peso medio, usando pares token texto/superficie por estado (`--status-*` / `--status-*-surface`). Sin clases de color hardcodeadas.
- **Semantic mapping:** borrador usa gris cálido; pendiente de Administración, ámbar; presupuesto aprobado, azul; lista para comprar, índigo; pago registrado, azul petróleo; pendiente de factura, naranja tostado; completada, verde; rechazada, rojo. Valores y contrastes en `design-system/odc/MASTER.md` §1.
- **El color nunca comunica solo:** el badge lleva siempre su etiqueta textual y su atributo `data-status`.

### Dialogs

**Character:** decisiones puntuales, elevadas sobre una capa de enfoque.

- **Surface:** fondo popover, radio de 0.625rem y padding de 1.25rem.
- **Backdrop:** negro al 30% con desenfoque suave cuando el navegador lo permite.
- **Motion:** fade y zoom discretos de 100ms al abrir y cerrar.

### Executive workspace components — enmienda aprobada #32

**Character:** datos completos y acciones concretas, con Inter, tinta y tokens vigentes; etiquetas en sentence case y tracking normal dentro del dashboard y Mis tareas.

- **Métrica ejecutiva:** cifra tabular de 24px, etiqueta/criterio de 12px y divisor antes del criterio. Usa el radio de tarjeta vigente, padding del token `executive-metric` y ninguna sombra; las cuatro cifras mantienen su definición aunque cambie la tabla.
- **Tabla operativa compartida:** tabla semántica con cabecera, filtros etiquetados, contador integrado y pie de paginación. Conserva folio, proveedor, descripción, estado, creación/antigüedad, importe y siguiente acción. Ancho mínimo local de 820px, texto de 12px, filas con divisores y sin elevación; contenido largo se ajusta dentro de las celdas. Búsqueda explícita, estado y orden consultan el servidor, con 10 filas por página. Las filas conducen al flujo permitido y no ejecutan transiciones.
- **Analítica:** línea SVG para 12 meses, escala desde cero y tabla textual desplegable equivalente; distribución con ocho etiquetas de estado, cantidades explícitas y barras en tinta. Los ejes usan 16 unidades SVG en un viewBox de 720px con ancho mínimo de 560px: al menos 12px efectivos de lectura. No comprimir la gráfica hasta volver ilegibles sus meses.
- **Revisión de nueva ODC:** el Dialog existente muestra el payload validado, total estimado MXN y destino antes de escribir. Descripción y comentarios respetan saltos y ajustan palabras largas; el contenido tiene scroll vertical local con altura máxima de viewport menos 32px. «Volver a editar» conserva campos; la acción principal nombra Borrador o Administración y se bloquea al procesar. El resultado muestra folio/estado reales y acceso al detalle; un envío fallido conserva la identidad del borrador para reintentar solo ese envío.
- **Estados de consulta:** carga anunciada, vacío propio por sección y error recuperable conservan el contexto solicitado. No presentar datos previos como nuevos ni una creación de resultado incierto como confirmada. Mantener foco visible, Escape y devolución de foco en el modal; conservar tema persistido desde el primer pintado y movimiento reducido.

## Do's and Don'ts

### Do:

- **Do** conservar la tinta y los neutros cálidos como voz principal y usar color solo para el estado de la orden y las señales (error, liquidación, deltas).
- **Do** mantener controles compactos de 2rem con foco visible de 3px.
- **Do** usar tarjetas o diálogos sólo cuando representen una capa de trabajo real.
- **Do** mostrar importes, folios, fechas y métricas con jerarquía fuerte y `tabular-nums`.
- **Do** respetar la inversión semántica completa entre tema claro y oscuro.

### Don't:

- **Don't** añadir gradientes, fondos ilustrativos o cualquier color fuera de los hues de estado y las señales.
- **Don't** usar el verde de liquidación fuera de registrar pago y completar la orden.
- **Don't** elevar ni desplazar tarjetas y filas en hover; una tabla que levita al pasar el ratón es ruido, no feedback.
- **Don't** aumentar la elevación de cada bloque: las sombras son una señal de capa, no un relleno visual.
- **Don't** usar bordes oscuros o gruesos para estructurar formularios y tablas; la separación debe mantenerse discreta.
- **Don't** convertir etiquetas, badges o color de estado en llamadas a la acción.
