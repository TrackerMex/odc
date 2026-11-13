# explore: odc-weekly-purchase-batches
Fecha: 2026-11-13 America/Mexico_City

## Contexto encontrado

Exploración de #45 únicamente. No se implementó código ni se modificaron specs,
tests o #44. Baseline `init.sh` ya verificado por leader (exit 0, 1,695 tests,
ambos builds y lint); no se repitió. #45 está `pending`. Este reporte distingue
hallazgos y propuestas; no sustituye la aprobación humana de requirements.

### Decisiones humanas recibidas

- Operaciones elige sus ODC guardadas listas, incluidas pendientes anteriores,
  y pulsa «Enviar concentrado» manualmente.
- Administración decide por ODC; DG recibe el conjunto aprobado solo cuando
  Administración ha aprobado/rechazado TODAS las compras del intento.
- DG aprueba/rechaza cada compra individualmente.
- Jueves estricto, excepciones de fecha, agrupación de correcciones y acceso
  documental histórico siguen siendo propuestas pendientes de aprobación.

### Máquina y permisos existentes que se reutilizan

- `backend/src/modules/odc/domain/entities/purchase-order.entity.ts`, tabla
  `TRANSITIONS`: T2/T10 `BORRADOR/RECHAZADA -> PENDIENTE_ADMIN`; T3 aprobación
  Admin a `PRESUPUESTO_APROBADO`; T4 rechazo Admin; T5 aprobación DG a
  `COMPRA_APROBADA`; T6 rechazo DG. T4/T6 usan motivo obligatorio. No duplicar
  esta máquina en un modelo paralelo de ODC del concentrado.
- Use cases en `backend/src/modules/odc/application/use-cases/`:
  `submit-odc` y `update-draft` exigen creador; el dominio limita edición a
  `BORRADOR/RECHAZADA`. `approve-budget`, `approve-purchase` y `reject-odc`
  impiden que creador y revisor sean el mismo usuario. Conservar estas
  comprobaciones incluso si una sesión cambió de rol desde la creación.
- `get-odc.usecase.ts` y `buildVisibilityWhere` del repositorio preservan
  privacidad de borrador ajeno; los demás estados son visibles actualmente
  a los tres roles. Seleccionar por propiedad requiere una consulta específica:
  la lista general de `RECHAZADA` también incluye las de otros creadores.
- `register-payment.usecase.ts` permite a cualquier Operaciones registrar pago
  de una `COMPRA_APROBADA` visible. No exige propiedad; el concentrado no debe
  introducir silenciosamente esa restricción ni esperar a las otras decisiones DG.

### Superficies reales y bypass de revisión DG

| Punto actual | Hallazgo / integración necesaria |
| --- | --- |
| `odc.controller.ts`: `POST /odcs/:id/approve-purchase` y `POST /odcs/:id/reject` | Ambos llegan a use cases que solo revisan creador y transición. Tras la primera aprobación Admin, una llamada directa DG ya puede decidir sin esperar al resto. El gate debe estar en servidor y transacción, también para rechazo DG; ocultar botones no basta. |
| `approve-budget.usecase.ts`, `reject-odc.usecase.ts` | La decisión Admin, registro por intento, transición/historial y posible liberación única hacia DG necesitan unidad atómica. Contar estados actuales de ODC no representa decisiones del intento. |
| `purchase-order.typeorm.repository.ts`: `buildExecutiveTaskWhere`, `buildFilteredTaskWhere`, `getExecutiveTasks`, `getExecutiveDashboard` | DG recibe hoy TODAS las `PRESUPUESTO_APROBADO`. Aplicar gate tanto a filas como a `total` y `actionableTotal`, prioridad y paginación. El dashboard fuerza tareas de todos los meses; `/tasks` filtra por mes de creación, por defecto el actual. Ninguno representa fecha del concentrado. |
| `get-executive-dashboard.usecase.ts`, `get-executive-tasks.usecase.ts` | Ambos mapean `PRESUPUESTO_APROBADO` a `APROBAR_COMPRA` por estado. Deben consumir elegibilidad real, sin anunciar acción prematura. |
| `frontend/src/routes/_authenticated/index.tsx`, `tasks.tsx`; `components/odc/executive-task-table.tsx` | Dashboard y bandeja enlazan al detalle. Los filtros DG también asumen que estado basta. Incorporar contexto de concentrado sin perder tareas legacy. |
| `GET /odcs`, `GET /odcs/:id`; `getExecutiveDashboard.oldestActiveOrders`, distribución/estadísticas | Son otras vías de descubrimiento: detalles y listas ven estados no borrador; órdenes antiguas activas incluyen presupuesto aprobado y enlazan a detalle. Debe quedar explícito si «recibir» restringe solo bandeja/acción o además lectura. Por defecto actual existe consulta transversal; no afirmar confidencialidad nueva sin aprobarla. |
| `frontend/src/routes/_authenticated/odcs/$id.tsx`; `components/odc/general-approval-actions.tsx` | La ruta monta acciones DG siempre; el componente solo exige rol DG y `PRESUPUESTO_APROBADO`. Una pestaña abierta antes del gate puede permanecer desactualizada. Exponer elegibilidad/capacidades del servidor y revalidarlas en cada mutación. Su insignia de validación busca cualquier aprobación en todo el historial, no la del intento actual. |
| `backend/src/modules/notifications/infrastructure/repositories/notification.typeorm.repository.ts` | Feed y contador consultan `odc_status_history` sin filtro de rol ni liberación: cada T3 se publica de inmediato. Hay que tratar AMBAS consultas y evitar aviso anticipado a DG. |
| `frontend/src/components/layout/notification-center.tsx`; `frontend/src/lib/api.ts` | Notificaciones enlazan a `/odcs/$id`, refrescan cada 30 s/foco/evento `odc:mutated`. Tipos actuales solo conocen transiciones de ODC, no «concentrado disponible». Un evento de liberación requeriría contrato explícito y actualización de destinos/textos. |
| `POST /odcs/:id/submit`; `frontend/src/components/odc/odc-form.tsx`, rutas `odcs/new.tsx` y `odcs/$id.tsx` | Sigue disponible envío individual y el formulario guarda antes de enviar. Definir integración: nuevas solicitudes fuera del concentrado podrían saltar la selección manual. Mantener endpoint legacy por compatibilidad no equivale a dejar un bypass para nuevos envíos. |

### Persistencia, concurrencia y documentos

- `purchase-order.repository.ts` solo ofrece `update` por ODC; su implementación
  TypeORM abre una transacción propia con compare-and-set `id/version/status`,
  aumenta versión, reemplaza partidas y guarda historial atómicamente. Invocar
  N veces ese método no produce envío all-or-nothing. Se necesita contrato de
  aplicación/repositorio para una unidad transaccional de varias órdenes.
- El repositorio usa `pessimistic_write` en recuperación de archivos, con orden
  ticket -> ODC. Diseñar y documentar orden determinista de locks del batch,
  pertenencias y ODC, compatible con #44 y sin callbacks que abran transacciones
  independientes. Revalidar estado/versión/cotizaciones al capturar snapshot.
- `purchase-order.mapper.ts` hidrata datos fiscales e items y el dominio verifica
  coherencia. #43 (`specs/odc-vat-16-percent/requirements.md`, R2–R5) exige
  preservar `items`, `subtotalCents`, `vatRateBps`, `vatCents`, `totalCents`
  persistidos. Envío directo de borrador histórico conserva tasa 0; llamar a
  `edit`/guardar implícitamente lo cambia a 1600. El concentrado de ODC listas
  debe capturar lo guardado sin recalcular ni guardar el formulario a escondidas.
- `odc-status-history-entry.entity.ts` identifica ODC, estados, actor, nota y
  fecha; no tiene intento ni snapshot. `rejectionReason` de cabecera puede
  conservar un motivo previo tras reenviar. El motivo y resultado de una revisión
  histórica necesitan identidad propia, enlazada al evento real, no deducirse
  de esa cabecera o de `status`.
- #44 está sin implementar y su checkbox humano aún vacío. Leer
  `specs/odc-quotation-attachments/{requirements,design}.md`: adjuntos opcionales,
  múltiples, opacos, alta/retirada por creador en BORRADOR/RECHAZADA; retirada
  impide nuevas descargas, incluso si se conocía ID. Debe implementarse/verificarse
  #44 antes de implementar #45; su spec se puede preparar ahora.
- Snapshot documental propuesto: metadatos/IDs de documentos asociados al envío,
  sin URLs temporales ni referencias privadas. No prometer copia archivada
  descargable tras retirada: contradice R4 de #44. Consultas posteriores deben
  respetar retirada y marcar documento no disponible; conservar archivo/copia
  requeriría nueva decisión humana y revisar #44/limpieza/retención.
- Migraciones reales en `backend/scripts/sql/`: `036-odc-version.sql`,
  `040-odc-line-items.sql`, `041-odc-vat.sql`; #44 propone 042 o siguiente libre.
  #45 irá después de #44 con número disponible. No hay runner TypeORM de
  migraciones en estos archivos; `backend/src/config/typeorm.config.ts` usa
  synchronize fuera de producción. Verificar SQL explícito y rollback en PG
  aislado, no asumir que synchronize demuestra migración ni tocar BD compartida.

## Riesgos / ambigüedades

- Rechazo Admin debe liberar esa ODC para corregir y volver a enviar aunque
  otras del mismo concentrado sigan esperando Admin/DG. Si se cuenta estado
  vivo, su reenvío a `PENDIENTE_ADMIN` vuelve a abrir falsamente la revisión
  antigua; si se bloquea pertenencia hasta cerrar todo el batch, impide corregirla.
- Lo mismo ocurre con rechazo DG mientras otras compras siguen sin decidir.
  Decisiones/snapshot del intento anterior deben seguir inmutables y completos.
  Aprobación DG individual debe permitir pago/evidencia/factura inmediatamente.
- Dos últimas decisiones Admin simultáneas deben liberar exactamente una vez.
  Cero aprobadas requiere resultado terminal explícito sin generar tarea DG vacía.
- Filtrar notificaciones viejas hasta liberación no basta: el usuario puede
  marcarlas leídas antes. El cursor actual es `users.notificationsReadAt`; una
  liberación con fecha nueva y durable evita perder el aviso por timestamp T3
  anterior. No falsificar una nueva transición de estado para notificar.
- Día, zona, hora límite, festivos/excepciones y si puede haber varios envíos
  del mismo creador/fecha no están confirmados. «Jueves» no significa
  automáticamente «creadas esa semana», un cron, ni un batch único global.
- La lectura DG previa al cierre y lectura del snapshot rechazado por Admin
  necesitan alcance explícito. La regla humana ya excluye esas compras de la
  revisión DG; visibilidad general actual y archivo histórico son otra cuestión.

## Recomendación

Propuestas para spec_author y revisión humana; ninguna se implementó:

1. Modelar envío/intento y sus miembros con snapshot inmutable, decisión Admin
   y DG separadas (actor, motivo, fecha, evento real) y referencia de intento
   anterior para correcciones. La pertenencia activa termina al rechazo
   correspondiente, no con el cierre global; exclusión de ODC activa se protege
   con restricción única/locks. Mantener miembros históricos para siempre como
   registros, independientemente del estado vivo de la ODC.
2. Agregar política de elegibilidad compartida que compruebe el intento activo
   liberado, aprobación Admin del miembro y decisión DG aún pendiente, tanto en
   acciones por batch como en endpoints individuales. Para ODC previas sin batch,
   conservar comportamiento actual explícitamente; migración no fabrica
   concentrados, snapshots ni aprobaciones históricas.
3. Enviar selección explícita de UUID y versión esperada, sin filtro por semana
   de creación; rechazar lista vacía/duplicados y límites aún por aprobar. Una
   transacción valida propiedad, estados elegibles y exclusividad, toma snapshots,
   ejecuta T2/T10 por miembro y confirma historial/batch/idempotencia juntos.
   Clave estable acotada al actor + payload canónico: mismo intento devuelve
   mismo resultado; misma clave con otra selección/versiones produce conflicto.
   Fallo de un miembro revierte todo; respuesta perdida se reconcilia por clave.
4. Resolver gate Admin por decisiones del intento, bajo lock del batch, y
   registrar liberación/notificación una sola vez. Nunca derivarlo contando
   `PRESUPUESTO_APROBADO` actuales ni esperar cierre DG para liberar rechazos.
5. Presentar para decisión: **jueves estricto**, servidor valida día en
   America/Mexico_City y rechaza fuera de ventana con excepción expresamente
   diseñada; o **jueves como fecha objetivo**, fecha de sesión etiquetada y envío
   manual en otros días sin bloqueo. La segunda facilita correcciones y varios
   envíos, pero no está aprobada. En ambos casos las ODC anteriores siguen
   seleccionables y cada corrección crea intento/snapshot nuevo.
6. Concretar endpoint individual de envío: opción de compatibilidad es delegarlo
   en envío unitario con las mismas garantías del concentrado; alternativa es
   deshabilitarlo para nuevas solicitudes con error explicativo, manteniendo
   revisión legacy ya enviada. Requiere contrato aprobado, no quitar botones
   dejando el endpoint sin regla.
7. Reservar verificación posterior: dos conexiones/barrera en
   `backend/test/odc-concurrent-updates.e2e-spec.ts` como patrón; doble envío y
   selección solapada, editar/adjuntar/retirar frente a envío, últimas decisiones
   Admin paralelas, DG antes del gate por ambos endpoints, respuesta perdida,
   rechazo-reenvío durante revisión antigua, aprobación DG/pago con otras
   pendientes, todos rechazados, privacidad/self-check, notificación/cursor y
   migración con ODC legacy fiscales 0/1600. UI: desktop/móvil, selección paginada
   explícita y errores 409 sin pérdida silenciosa ni guardado fiscal implícito.

## Aclaración humana posterior a la exploración
El usuario confirmó: jueves como día habitual, permitiendo envíos manuales otros días para urgencias o correcciones. La futura spec debe recoger esta decisión y no imponer un bloqueo por día ni un cron.
