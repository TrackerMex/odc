---
feature: "odc-weekly-purchase-batches"
status: draft
tags: [backend, frontend, odc, spec]
---

# Requisitos — [[odc-weekly-purchase-batches]]

> Propuesta para revisión humana, sin autorización de implementación. Cada
> requisito es verificable; ver [[design]], [[tasks]] y [[traceability]].
> La feature #44 debe estar implementada y verificada antes de implementar #45.

## Decisiones confirmadas por el usuario

- Operaciones revisa, selecciona sus ODC guardadas listas y pulsa «Enviar
  concentrado» manualmente; puede incluir pendientes anteriores.
- Administración aprueba o rechaza cada ODC. Dirección General recibe el
  concentrado cuando Administración ha decidido todas y solo decide sobre las
  aprobadas por Administración; las rechazadas pueden conservarse como contexto.
- Dirección General aprueba o rechaza una ODC completa, nunca sus partidas.
- Jueves es el día habitual y se permite enviar manualmente otros días por
  urgencias o correcciones, sin convertirlo en una ventana obligatoria.

El resto de contratos, persistencia, pantallas y reglas de recuperación descritos
abajo son propuestas técnicas y funcionales para este gate humano; no constituyen
confirmaciones adicionales ni aprueban la spec de #44.

## Requisitos funcionales

- **R1 — Preparar una selección explícita**: WHEN un usuario `DIRECTOR_OPS`
  prepara un concentrado THE SYSTEM SHALL permitir guardar y modificar un
  borrador con una selección explícita de ODC propias, ya guardadas, válidas y
  en `BORRADOR` o `RECHAZADA`, sin revisión activa de otro intento; SHALL incluir
  ODC anteriores sin exigir una fecha de creación dentro de la semana. El
  borrador no reserva exclusivamente las ODC; la elegibilidad se revalida al
  enviar. La selección SHALL persistir al paginar sin seleccionar implícitamente
  otras páginas. Una selección vacía puede guardarse como borrador pero no
  enviarse. Añadir una ODC SHALL NOT guardarla, editarla ni aplicar IVA
  implícitamente. *Verificación*: propiedad, estados, pendientes antiguas,
  paginación, borrador vacío y dos borradores con una misma ODC.

- **R2 — Identificar fecha de referencia y envío real**: WHEN se prepara o
  envía un concentrado THE SYSTEM SHALL identificarlo con un ID y una fecha de
  referencia de jueves elegida como fecha de calendario (`YYYY-MM-DD`), separada
  de `submittedAt` asignado por servidor al envío y presentado en
  `America/Mexico_City`. SHALL permitir enviar manualmente cualquier día/hora y
  repetir la misma fecha de referencia con IDs distintos; nunca SHALL restringir
  por fecha de creación de las ODC ni ejecutar envío programado. Fechas inválidas
  o referencias que no sean jueves SHALL producir 400 sin cambios. SSR y cliente
  SHALL mostrar la misma fecha de referencia sin desplazamiento por zona.
  *Verificación*: jueves, otro día, varios envíos con igual referencia, límites
  de medianoche MX y renderizado en zonas diferentes.

- **R3 — Enviar todo o nada**: WHEN el creador autorizado pulsa «Enviar
  concentrado» con IDs y versiones esperadas THE SYSTEM SHALL revalidar todas
  las ODC, pertenencia, estados, versiones, validez y cotizaciones confirmadas,
  y confirmar en una sola transacción el envío, miembros/snapshots, T2/T10 a
  `PENDIENTE_ADMIN`, historial y resultado idempotente. IF la selección está
  vacía, contiene duplicados, ODC ajenas/inexistentes, una ODC no elegible o una
  versión/cotización concurrentemente modificada THEN THE SYSTEM SHALL rechazar
  todo sin enviar miembros parciales, reservar pertenencias ni generar avisos.
  Datos inválidos SHALL producir 400; conflictos de estado/versión/pertenencia,
  409; acceso/inexistencia seguirá la política vigente sin filtrar datos ajenos.
  Un envío confirmado SHALL dejar el borrador y sus miembros inmutables para
  edición. *Verificación*: cada fallo de un miembro, fallo de persistencia
  intermedio y commit completo con N historiales.

- **R4 — Preservar instantáneas y totales del intento**: WHEN se confirma un
  envío THE SYSTEM SHALL fijar por miembro ODC ID/número/versión enviada,
  proveedor, partidas ordenadas, comentarios, `subtotalCents`, `vatRateBps`,
  `vatCents`, `totalCents` y metadatos/IDs/nombres de cotizaciones presentes,
  sin URLs firmadas ni referencias internas de almacenamiento. SHALL capturar
  los valores persistidos, incluida tasa histórica 0, sin recalcular ni editar.
  La versión enviada SHALL permanecer histórica; las decisiones usarán la versión
  vigente esperada de la ODC, no la versión original del snapshot.
  WHEN se consulta ese intento THE SYSTEM SHALL calcular sus totales de ODC
  presentadas, aprobadas por Admin, rechazadas por etapa y aprobadas por DG a
  partir de snapshots y decisiones del intento, con enteros seguros sin
  truncamiento ni doble conteo en cada categoría, nunca desde ODC vivas. IF una
  suma excede el rango seguro THEN SHALL rechazar la operación sin persistencia
  parcial. Partidas, importes y metadatos documentales históricos SHALL permanecer iguales
  aunque la ODC posteriormente se corrija, reenvíe o pague. *Verificación*:
  varias partidas/tasas, suma límite/desbordamiento y cambios posteriores.

- **R5 — Decidir cada ODC en Administración**: WHILE un concentrado está en
  revisión Admin THE SYSTEM SHALL permitir a `ADMINISTRACION`, con la segregación
  creador/revisor existente, aprobar o rechazar cada miembro pendiente mediante
  T3 o T4 de `PurchaseOrder.transition`, registrando actor, fecha, resultado,
  motivo y vínculo al evento real de historial en ese intento. Un rechazo SHALL
  exigir motivo no vacío tras `trim`; cada decisión SHALL afectar solo esa ODC
  completa. IF faltan permisos, motivo o el miembro ya fue decidido THEN SHALL
  rechazar sin nueva transición (salvo repetición idempotente R10). Un rechazo
  SHALL NOT decidir ni bloquear la aprobación de los otros miembros. No SHALL
  existir aprobación implícita de todo el concentrado. *Verificación*: matriz de
  roles/creador, motivos, dobles decisiones y resultados mixtos.

- **R6 — Liberar DG solo al terminar Administración**: WHILE falte cualquier
  decisión Admin del intento THE SYSTEM SHALL mantener cerrada su revisión DG y
  rechazar toda mutación DG, incluidas llamadas directas y pestañas antiguas,
  aunque una ODC viva ya esté en `PRESUPUESTO_APROBADO`. WHEN se confirma la
  última decisión Admin THE SYSTEM SHALL, atómicamente con ella, liberar una
  sola vez el intento a DG si tiene aprobadas Admin, habilitando exclusivamente
  esas ODC; si no tiene ninguna SHALL cerrarlo sin revisión ni aviso DG vacío.
  La condición SHALL derivarse de las decisiones del intento, nunca de estados
  actuales de ODC. Las rechazadas Admin podrán mostrarse read-only como contexto
  y totales, sin acción DG. *Verificación*: primera/penúltima/última decisión,
  dos últimas paralelas, todos rechazados, endpoints directos y reenvío R8.

- **R7 — Decidir cada ODC en Dirección General**: WHEN un usuario
  `DIRECTOR_GENERAL` revisa un intento liberado THE SYSTEM SHALL permitirle,
  respetando segregación creador/revisor, decidir cada ODC aprobada Admin y aún
  pendiente DG mediante T5 o T6; un rechazo SHALL exigir motivo no vacío tras
  `trim`. SHALL registrar decisión/actor/fecha/motivo/historial por miembro,
  sin decisión por partida o aprobación global implícita. Cada aprobación DG
  SHALL habilitar inmediatamente el flujo de pago existente para esa ODC con
  sus permisos actuales, sin esperar otras decisiones DG ni exigir que quien
  paga sea su creador. WHEN todas las aprobadas Admin tengan decisión DG THE
  SYSTEM SHALL cerrar el intento; los rechazos de otras ODC no detienen las
  aprobadas. *Verificación*: una aprobación con otras pendientes, pago por otro
  Ops autorizado, rechazo parcial y cierre final.

- **R8 — Corregir y reenviar sin alterar el pasado**: WHEN Admin o DG rechaza
  una ODC THE SYSTEM SHALL liberar solo su pertenencia activa al confirmar el
  rechazo y permitir a su creador editarla/reenviarla con los permisos existentes,
  aunque el intento anterior siga abierto. El reenvío en concentrado SHALL crear
  otro intento/miembro con vínculo al miembro rechazado de origen; SHALL conservar
  intactos snapshot, motivo y decisiones anteriores. La etapa del intento previo
  SHALL evolucionar solo según su propio ledger. No SHALL reabrir la
  revisión antigua cuando la ODC vuelva a `PENDIENTE_ADMIN`, ni permitir dos
  revisiones activas para una misma ODC. Una ODC ya en revisión o aprobada SHALL
  NOT volver a seleccionarse. *Verificación*: rechazo Admin y DG seguido de
  edición/reenvío antes del cierre anterior y consulta simultánea de ambos.

- **R9 — Controlar acceso, acciones y compatibilidad individual**: WHEN se
  consulta un concentrado THE SYSTEM SHALL conservar consulta para su creador y
  permitir su borrador solo a él,
  acceso Admin tras el envío y acceso DG a los datos del concentrado solo tras
  liberarlo. Esto no SHALL cambiar la visibilidad actual de listas/detalles ODC
  individuales: «recibir» distingue bandeja/notificación/revisión del concentrado
  de la consulta transversal de una ODC visible. Para una ODC con revisión activa,
  los endpoints individuales submit/approve-budget/approve-purchase/reject SHALL
  impedir modificarla fuera del coordinador de concentrados con 409 y referencia
  a la acción/concentrado vigente, sin revelar recursos no autorizados. El servidor
  SHALL revalidar capacidad/etapa en cada mutación. Para ODC sin revisión activa
  vinculada SHALL conservar el flujo individual y sus permisos como alternativa,
  sin crear concentrados históricos ni permitir que este flujo reabra un miembro
  decidido. Sin sesión SHALL responder 401; rol no autorizado, 403 según política
  vigente. *Verificación*: matriz por etapa, acceso por ID, rutas individuales,
  pestaña desactualizada y ODC legacy sin concentrado.

- **R10 — Reintentar y competir sin duplicados**: WHEN se repite un envío o
  decisión con igual clave actor-operación y payload canónico THE SYSTEM SHALL
  devolver el resultado confirmado sin repetir transición, historial, miembro o
  entrega; IF la misma clave se usa con payload distinto THEN SHALL devolver
  409. WHEN compiten envíos solapados, decisiones, edición/cotizaciones y envío,
  o últimas decisiones Admin THE SYSTEM SHALL resolver por versión, exclusión
  de revisión activa y locks transaccionales con un único resultado coherente,
  sin sobrescritura, deadlock por orden inverso ni efectos parciales. Tras una
  respuesta perdida SHALL poder recuperarse el resultado con la clave. Un fallo
  antes del commit SHALL dejar la operación reintentable; un fallo después no
  SHALL duplicarla. *Verificación*: PostgreSQL con conexiones simultáneas y
  barreras, respuesta incierta, conflicto de payload y rollback inducido.

- **R11 — Bandejas, avisos y detalle coherentes**: WHEN se confirma el envío
  THE SYSTEM SHALL publicar una entrega durable a Admin por concentrado; WHEN se
  libera a DG SHALL publicar una entrega durable DG por concentrado con fecha de
  liberación nueva, sin falsificar transiciones ODC. Feed, contador no leído y
  cursor `users.notificationsReadAt` SHALL respetar el gate: las T3 parciales del
  intento no generan aviso/tarea DG anticipados y marcar leído antes de liberar
  no pierde el aviso posterior. Dashboard, bandejas, filtros, totales,
  `actionableTotal`, prioridad y paginación SHALL usar elegibilidad servidor sin
  ofrecer `APROBAR_COMPRA` antes del gate; conservarán el historial individual y
  tareas/avisos legacy. Una entrega agrupada SHALL NOT contarse además como N
  avisos de miembros; conteos de concentrados y compras pendientes SHALL indicar
  explícitamente su unidad, sin duplicar una tarea como lote y miembro ni contar
  una fila de lote como otra compra. La UI SHALL mostrar resumen/totales, tabla de ODC con
  partidas expandibles, cotizaciones, resultados/motivos por ODC y acciones
  habilitadas por servidor, con estados de carga/error/409 y navegación al
  concentrado o contexto de solo lectura autorizado. *Verificación*: feed y
  contador antes/después de leer/liberar, paginación y navegador desktop/móvil.

- **R12 — Documentos, migración y regresiones**: WHEN se consulta un documento
  del snapshot THE SYSTEM SHALL conservar su metadata/ID para auditoría y exigir
  autorización actual y pertenencia ODC-documento para cada nueva descarga según
  #44. IF fue retirado tras un rechazo THEN SHALL mostrar «retirado/no disponible»
  y negar nuevas descargas; no SHALL prometer una copia archivada descargable.
  URLs ya entregadas siguen sujetas al TTL de #44. WHEN se prepara el despliegue
  de #45 THE SYSTEM SHALL incluir y documentar SQL versionado posterior a #44
  con número libre, ejecución manual controlada y rollback atómico, sin fabricar
  concentrados para ODC históricas ni perder montos,
  partidas, versiones, historial, cotizaciones, facturas o comprobantes. SHALL
  verificarse migración/rollback en PostgreSQL aislado, documentar respaldo y
  confirmación de ambiente antes de toda ejecución compartida y excluir aplicación
  automática al arrancar. SHALL conservar contratos,
  autorizaciones y recuperación de archivos/pago existentes. *Verificación*:
  retirada/reenvío, documento cruzado, SQL aislado con legacy 0/1600 y regresiones
  HTTP, unitarias y UI de los flujos existentes.

## Ejemplo de aceptación mixto

Operaciones envía A, B y C. Admin aprueba A y rechaza B con motivo: DG todavía
no recibe el concentrado ni puede decidir A. Admin aprueba C, la última pendiente:
se libera una vez con A y C accionables; B queda como contexto rechazado. B ya
puede corregirse y enviarse en otro intento sin reabrir este. DG aprueba A y puede
seguir su pago inmediatamente; rechaza C con motivo. El intento cierra con dos
aprobadas Admin, una rechazada Admin, una aprobada DG y una rechazada DG. Ningún
rechazo convierte automáticamente las otras ODC en rechazadas ni aprobadas.

## Fuera de alcance

- Correo, WhatsApp, cron, scheduler, envío automático o ventanas horarias.
- Aprobaciones por partida, aprobación de lote sin decisiones individuales,
  compras/pagos automáticos o nuevo presupuesto/saldo contable disponible.
- Exportación PDF/XLSX, retención permanente de archivos retirados y nuevas
  reglas globales de confidencialidad de ODC.
- Implementar o aprobar #44, implementar #45, ejecutar migraciones compartidas,
  despliegue o publicación de esta propuesta.

## Aprobación

- [ ] Aprobado por humano (fecha: ____)
