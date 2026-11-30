# Rediseño visual 2026 — referencia

> Fuente: lienzo de diseño aprobado para exploración (privado) —
> https://claude.ai/artifact/2ooXrLGKuLQLmayMwhpmtC
> Copia local de los mockups (HTML estático, abrir en navegador no aplica: usan
> el runtime del lienzo; leer como referencia de markup/estilos):
> `docs/design/redesign-2026/{resumen-ejecutivo,mis-tareas,detalle-odc}.html`
>
> Los datos de los mockups son **de ejemplo** (folios, montos, personas). No
> son requisitos.

## Dirección visual

Monocromo cálido, inspirado en dashboards fintech: fondo gris claro, tarjetas
blancas muy redondeadas, bloques casi negros para lo más importante (KPIs,
avance del flujo, resumen de compra), tipografía Inter con cifras tabulares.
El color se reserva para estados de ODC y señales (deltas, alertas).

## Tokens propuestos (modo claro)

| Rol | Valor | Uso |
|---|---|---|
| Fondo exterior | `#E6E6E4` | Lienzo detrás del contenedor de la app |
| Fondo app / sidebar | `#F6F6F5` | Contenedor principal, sidebar, fondos internos de tablas/listas |
| Superficie | `#FFFFFF` | Tarjetas |
| Borde | `#ECECE9` / `#E6E6E3` | Tarjetas / controles |
| Ítem activo de navegación | `#E9E9E6` | Fondo del enlace activo |
| Tinta | `#141414` | Texto principal, botones primarios |
| Tinta secundaria | `#3D3D3B` / `#5C5C5A` | Texto de apoyo |
| Tinta atenuada | `#6B6B69` | Etiquetas, metadatos (≥4.5:1 sobre blanco y `#F6F6F5`) |
| Bloque oscuro | `#1A1A1A` | Tarjeta hero de KPIs, stepper, resumen de compra |
| Tile sobre oscuro | `#242424`–`#2E2E2D`, borde `#333332` | Tarjetas dentro del bloque oscuro |
| Delta positivo / negativo (sobre oscuro) | `#5BD48A` / `#FF8A80` | Comparativas mes a mes |
| Alerta | `#D23B2F` | Punto de notificación, antigüedad > 10 días (`#AE231B` sobre claro) |

Radios: contenedor 24px, tarjetas 22px, tiles internos 12–16px, controles
10–12px, chips 999px. Sombras solo en bloques oscuros y logo
(`0 12px 30px rgba(0,0,0,.12)`). Controles de 40–44px de alto (objetivo
táctil ≥ 44px en navegación y acciones primarias).

### Estados de ODC (chips)

| Estado | Fondo | Texto |
|---|---|---|
| Borrador | `#EFEFED` | `#4A4A48` |
| Pendiente de Administración | `#FFF0D9` | `#844600` |
| Presupuesto aprobado | `#E5ECFF` | `#2445A3` |
| Lista para comprar | `#ECE8FF` | `#4A35AE` |
| Pago registrado | `#E0F2F6` | `#13586E` |
| Pendiente de factura | `#FCE9DA` | `#933608` |
| Completada | `#E1F3E6` | `#1A6638` |
| Rechazada | `#FDE6E3` | `#AE231B` |

Deben mapearse a los tokens existentes `status-*` / `status-*-surface`
(feature 23) — no crear una segunda fuente de verdad. El modo oscuro **no
está diseñado**: la spec de tokens debe definir su equivalente.

## Patrones por pantalla

- **Shell**: sidebar con logo (cuadro negro + "ODC"), grupo "Espacio de
  trabajo", contador de tareas en "Mis tareas", pie con Ayuda/Apariencia o
  usuario. Barra superior: búsqueda, "Nueva orden" (primario negro),
  notificaciones con punto, chip de usuario con rol.
- **Resumen ejecutivo**: bloque oscuro con 3 KPIs (importe pagado, requieren
  intervención, ODC creadas) + deltas; tarjeta "Órdenes por estado" (barra
  apilada + leyenda); gráfica 12 meses (importe + compras) con tooltip oscuro;
  "Actividad reciente"; "Tareas prioritarias" en tabla; "Principales
  proveedores" con barras.
- **Mis tareas**: franja oscura de resumen (4 cifras), filtros segmentados por
  grupo de estado, orden por antigüedad, tabla con acción siguiente por fila.
- **Detalle de ODC**: breadcrumb, número + chip, acciones (PDF, acción
  primaria del estado), stepper oscuro de 7 estados, partidas con
  Subtotal/IVA 16%/Total, pago, documentos, tarjeta resumen del proveedor,
  historial.

## Reglas para las features `redesign-*`

1. Una feature por fase; ninguna cambia lógica de negocio, contratos de API ni
   permisos por rol.
2. Consultar `.claude/skills/modern-web-guidance/` (ver `AGENTS.md` §2) y
   citar las guías aplicadas en la spec.
3. Accesibilidad: contraste 4.5:1, foco visible, `aria-current` en
   navegación, tablas con `scope`, gráficas con alternativa textual.
4. Funcionar en ancho de teléfono: sidebar colapsable, tablas con scroll
   horizontal propio, toolbars que envuelven.
