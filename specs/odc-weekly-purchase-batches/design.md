---
feature: "odc-weekly-purchase-batches"
status: draft
tags: [backend, frontend, odc, spec]
---

# Diseño — [[odc-weekly-purchase-batches]]

> Borrador de alto nivel para [[requirements]]. No código, SQL ejecutado ni
> aprobación de #44/#45. Las decisiones de UX/contrato siguientes son propuestas
> para este gate, salvo las decisiones humanas enumeradas en requirements.

## Modelo y etapas (R1–R8)

Proponer un módulo `purchase-batches` con entidades puras `PurchaseBatch`,
`PurchaseBatchMember`, `BatchDecision` y `BatchDelivery`. El concentrado tiene
etapa propia `BORRADOR -> REVISION_ADMIN -> REVISION_DG -> CERRADO`; si todas
las decisiones Admin rechazan, pasa directamente de `REVISION_ADMIN` a `CERRADO`.
Estas etapas no se añaden al enum ODC. El ledger de miembros/decisiones del intento
determina pendientes y cierre, independientemente del estado vivo de cada ODC.

El borrador pertenece a Ops, contiene fecha de referencia y selección explícita
con versiones esperadas y no crea reserva exclusiva. Un identificador opaco
estable identifica cada envío, incluso con igual creador/jueves. Tras enviar no
se edita; una corrección crea otro envío. Cada miembro reenviado conserva
`originMemberId` del rechazo previo. La pertenencia activa es única por ODC y
termina al rechazo Admin/DG o decisión DG terminal; el historial no se elimina.
Estar aprobado no vuelve a hacer elegible una ODC: R1/R3 exigen BORRADOR/RECHAZADA.

El miembro guarda snapshot inmutable: ODC ID, número y versión previa al submit,
proveedor, partidas y su orden, comentarios, desglose fiscal persistido y
metadata de cotizaciones (IDs/nombres y atributos públicos necesarios). Guardar
también el vínculo al historial real de envío y las decisiones Admin/DG con su
evento de historial, actor, fecha y motivo. La versión del snapshot es histórica
y distinta del token de versión vigente esperado para cada decisión: submit y
T3 incrementan versiones, por lo que DG nunca hace CAS contra la versión original
enviada. Conservar/controlar aparte la versión vigente esperada y actualizarla
tras T2/T10, T3 y T5/T6; el token CAS de una decisión corresponde al estado actual.
No interpretar `rejectionReason`
actual ni cualquier aprobación histórica como decisión de este intento.
Proyecciones de totales suman snapshot/ledger por categoría; no recuentan el
estado vivo ni reconstruyen el snapshot desde una ODC pagada o corregida.
Validar centavos y acumulaciones con enteros seguros; no truncar ni aceptar
totales calculados por el cliente. Conservar IVA 0 histórico tal como se guardó.

ODC sigue usando `PurchaseOrder.transition`: T2/T10 en envío, T3/T4 en Admin y
T5/T6 en DG, con permisos y checks creador/revisor existentes. Cada decisión
es una operación individual y guarda su historial en la misma unidad atómica.
No nace un presupuesto disponible adicional. T5 habilita el pago existente de
esa ODC sin esperar al resto ni cambiar permisos de `register-payment`.

## Coordinador transaccional y concurrencia (R3, R5–R10)

Definir en domain puertos de repositorio/unidad de trabajo para envío de N ODC,
decisión individual y lecturas; application depende solo de esos puertos.
Infrastructure implementa la unidad con un único `EntityManager`/transaction.
Reutilizar la lógica pura de transición, sin invocar N veces el `update` actual
que abre transacciones por ODC, ni anidar transacciones de use cases.

La transacción de envío revalida propiedad, estado/versión, asociación documental
confirmada y ausencia de revisión activa; captura snapshots, ejecuta transiciones,
escribe historial, miembros, exclusión activa, entrega Admin e idempotencia antes
del commit. Constraints/compare-and-set protegen exclusión y versiones aun con
dos borradores coincidentes. Una operación inválida revierte todo. Decisión Admin
actualiza un miembro y ODC; bajo serialización del intento cuenta decisiones de
ese ledger, libera una vez DG o cierra vacío y persiste la entrega en el mismo
commit. Decisión DG verifica liberación y pertenencia antes de T5/T6.

Antes de implementar, concretar y documentar un único orden determinista de locks
entre tickets de archivos, ODC, pertenencias y concentrados; auditar todas las
rutas que participan. El código de recuperación actual usa ticket -> ODC: no se
puede imponer batch -> ODC y luego adquirir batch desde un camino ODC -> batch.
La propuesta es adquirir primero los recursos de archivos necesarios siguiendo
ticket -> ODC, ordenar IDs dentro de cada clase y adquirir los locks de intento
con una estrategia común después; si el set de miembros debe descubrirse antes,
leerlo sin lock y revalidarlo bajo la unidad, con retry acotado de conflictos.
La elección concreta debe probarse con todas las rutas de #44 antes de cerrar
esta decisión de implementación. No realizar I/O del proveedor dentro de la
transacción; solo metadata confirmada. No justificar seguridad con mocks de locks.

Clave idempotente persistida con alcance actor + operación, payload canónico
(batch/miembro, selección y versiones, acción y motivo normalizado) y resultado.
Ordenar selección para canonicalizar sin alterar el orden de partidas. Misma
clave/payload retorna resultado; clave distinta o payload distinto no puede
sobrescribir una decisión terminal. Misma clave con otro payload devuelve 409.
Persistir el resultado junto con efectos permite reconciliar respuesta perdida.
Entrega única por batch/etapa mediante constraint y evento durable/outbox; no
duplicar por reintento ni por últimas decisiones Admin concurrentes.

## Contratos propuestos y acceso (R1–R3, R5–R11)

Rutas nuevas propuestas, por confirmar en implementación sin alterar semántica:

| Operación | Contrato propuesto |
| --- | --- |
| Lista/selección Ops | `GET /purchase-batches`, `GET /purchase-batches/eligible-odcs`; filtro propietario y estados enviables explícito |
| Crear/editar borrador | `POST /purchase-batches`, `PATCH /purchase-batches/:id`; referencia jueves y selección IDs/versiones |
| Detalle | `GET /purchase-batches/:id`; snapshots, decisiones, totales y capacidades reales del actor |
| Enviar | `POST /purchase-batches/:id/submit`; clave idempotente, versiones esperadas; devuelve intento confirmado |
| Decisión Admin | `POST /purchase-batches/:id/members/:memberId/admin-decision`; approve/reject, motivo y clave |
| Decisión DG | `POST /purchase-batches/:id/members/:memberId/dg-decision`; approve/reject, motivo y clave |

Autenticación cookie/guards existentes. Controller valida DTOs y traduce errores
puros a 400/401/403/404/409; application aplica propiedad/etapa/segregación y no
confía en capacidades enviadas por cliente. Mantener política de recursos ajenos
sin revelar identificadores. Creador conserva consulta después de enviar;
batch borrador solo creador; Admin después de submit;
DG solo tras liberación. No cambiar lectura transversal existente de ODC visibles:
DG puede consultar una ODC individual sin haber recibido todavía el batch y sin
capacidad de decidir. Las capacidades en DTO distinguen consulta de revisión.

`POST /odcs/:id/submit`, `/approve-budget`, `/approve-purchase` y `/reject`
comprueban pertenencia activa en servidor antes de mutar. Si la hay, 409 con
referencia autorizada al coordinador/acción actual. Para ODC sin revisión activa
se conserva flujo individual existente como alternativa explícita. No migrar
silenciosamente todo submit individual a un batch ni fabricar históricos.
Un miembro rechazado ya no activo admite corrección y flujo individual actual,
sin que ello modifique ni reabra el intento anterior. La exclusión/check se hace
en la misma unidad que la transición para impedir TOCTOU con un envío simultáneo.

## Bandejas, avisos y UI (R2, R4, R9–R12)

Incorporar elegibilidad por intento a `buildExecutiveTaskWhere`,
`buildFilteredTaskWhere`, `getExecutiveTasks`, `getExecutiveDashboard` y sus
use cases. Aplicar la misma política en filas, `total`, `actionableTotal`,
prioridad, filtros y paginación: `PRESUPUESTO_APROBADO` por sí solo no autoriza
DG para un miembro de concentrado. Mantener tareas individuales legacy. No
confundir filtros actuales por mes de creación ODC con referencia del batch.

Notifications actualmente lee `odc_status_history`; integrar entregas propias
tipadas Admin/DG y su timestamp nuevo con feed, contador y el cursor global
`users.notificationsReadAt`. Suprimir avisos accionables DG de T3 parciales de
este intento en ambas consultas, manteniendo historial de ODC consultable.
Una entrega por etapa tiene destino batch y texto/resumen autorizado; rechazos
no generan acción DG. Leer antes del gate no consume una entrega futura. No
insertar falsas transiciones ODC para notificar ni usar la antigua fecha T3 como
fecha de liberación. Conservar eventos/contratos de notificaciones individuales.
Suprimir también la representación redundante de T2/T10 como N entregas Admin
cuando ya existe entrega agrupada, sin borrar ni ocultar su historial individual.
Contar una sola entrega por etapa/batch, no sumar simultáneamente lote y avisos
accionables por sus miembros. Etiquetar si un contador mide concentrados o compras;
las proyecciones de tareas ODC pueden contar miembros elegibles, pero sin duplicar
una fila de lote como si fuera otra compra.

Proponer rutas frontend `purchase-batches/index`, `/new` y `/$id` bajo
`_authenticated`. Resumen con ID, jueves de referencia, timestamp MX, etapa y
totales; tabla ODC con proveedor, monto, resultado/motivo y expansión de partidas
y cotizaciones; selección explícita paginada y revisión previa al botón manual.
Mostrar rechazos Admin read-only en DG. Renderizar acciones desde capacidades
servidor y revalidar/invalidate tras cada mutación y 409. No enviar desde el
formulario ni disparar autosave/edición fiscal al seleccionar. Mantener selección
y comunicar conflictos para revisar; no enviar automáticamente otra selección.

Usar componentes shadcn/ui existentes/descubiertos con sus tools al implementar:
Button, Table, Checkbox, Dialog, Collapsible y Alert según disponibilidad, sin
componentes custom innecesarios. Verificar teclado, foco, móvil/desktop y estados
carga/vacío/error. Calendario de referencia se trata como fecha sin conversión
UTC; timestamps reales se almacenan como instantes y formatean explícitamente en
`America/Mexico_City` tanto en SSR como en cliente.

## Cotizaciones y migración (R4, R8, R12)

Dependencia dura: implementar/verificar #44 antes de comenzar código #45. El
snapshot conserva metadata histórica, no una copia documental permanente. Una
retirada autorizada en RECHAZADA hace que nuevas consultas de descarga fallen
según R4 de #44; detalle histórico muestra retirado/no disponible. Resolver
disponibilidad y autorización actual al descargar; conservar la metadata enviada
sin URLs firmadas, credenciales o storage keys. Enlaces ya firmados conservan su
TTL actual. Una corrección con distintos adjuntos crea snapshot nuevo.

SQL nuevo en `backend/scripts/sql/`, posterior a la migración finalmente usada
por #44 (número siguiente libre, no asumir 042). Crear entidades/índices de batch,
miembros/snapshots/decisiones, exclusión activa, idempotencia y entregas con claves
foráneas y unicidades. Ningún backfill inventa batch/decisiones/snapshots de ODC
legacy. No cambiar tablas fiscales ni borrar historial/archivos. Probar SQL
explícito y rollback transaccional con datos 0/1600 en PostgreSQL aislado;
`synchronize` no demuestra la migración. No ejecutar SQL en esta sesión de spec.
La migración se entrega para aplicación manual controlada, nunca auto-run al
arrancar; el procedimiento exige respaldo y confirmación del ambiente antes de
cualquier ejecución compartida, con evidencia previa del ensayo aislado.

## Archivos afectados previstos

| Capa/superficie | Rutas y responsabilidad |
| --- | --- |
| Domain nuevo | `backend/src/modules/purchase-batches/domain/entities/`, `domain/repositories/`, `domain/errors/`: entidades puras, políticas, puertos de lectura/unidad transaccional |
| Application nuevo | `backend/src/modules/purchase-batches/application/use-cases/`, `application/dto/`: preparar/enviar/decidir/consultar; contratos independientes de ORM |
| Infrastructure nuevo | `backend/src/modules/purchase-batches/infrastructure/{entities,repositories,controller,mappers}/`, `purchase-batches.module.ts`: ORM/HTTP y unidad atómica; registrar módulo en composición existente |
| Domain ODC existente | `backend/src/modules/odc/domain/entities/purchase-order.entity.ts`, `domain/repositories/purchase-order.repository.ts`: reutilizar máquina; integrar puerto/eligibilidad sin duplicar estados |
| Application ODC existente | `backend/src/modules/odc/application/use-cases/{submit-odc,approve-budget,approve-purchase,reject-odc,get-odc,get-executive-dashboard,get-executive-tasks}.usecase.ts`: coordinación, capacidades y gate; preservar `register-payment.usecase.ts` |
| Infra ODC existente | `backend/src/modules/odc/infrastructure/repositories/purchase-order.typeorm.repository.ts`, `infrastructure/controller/odc.controller.ts`, `infrastructure/mappers/odc-response.mapper.ts`: exclusión/consultas y respuestas |
| Notifications | `backend/src/modules/notifications/infrastructure/repositories/notification.typeorm.repository.ts` y contratos/use cases relacionados: feed/contador con entregas y cursor |
| Persistencia | `backend/scripts/sql/`: migración nueva después de #44, SQL y rollback aislados |
| Frontend nuevo | `frontend/src/routes/_authenticated/purchase-batches/`, `frontend/src/components/purchase-batches/`: preparación/revisión/detalle |
| Frontend integración | `frontend/src/lib/{api,odc}.ts`, rutas `_authenticated/{index,tasks}.tsx`, `_authenticated/odcs/$id.tsx`, `components/odc/{executive-task-table,general-approval-actions}.tsx`, `components/layout/notification-center.tsx`: tipos, contexto, capacidades, navegación y avisos |
| Verificación | Tests unitarios junto a cada archivo; `backend/test/` HTTP/PG (patrón `odc-concurrent-updates.e2e-spec.ts`); Vitest y `frontend/e2e/` navegador real |

## Alternativas descartadas

- Cron/jueves bloqueante o fecha ODC de esa semana: contradice envío manual y
  pendientes anteriores; referencia jueves es una etiqueta calendárica separada.
- Aprobar todo el lote o partidas: contradice decisiones individuales por ODC.
- Contar estados vivos para liberar/cerrar: reenvío, rechazo y pago corrompen la
  interpretación del intento; se conserva ledger inmutable por miembro.
- Loop de N `repository.update`: transacciones independientes dejan envío parcial.
- Ocultar botones DG como gate: endpoints, notificaciones y pestañas viejas lo evaden.
- Reservar ODC desde borrador o retener rechazadas hasta cierre: bloquea preparación
  y corrección; exclusión solo durante revisión activa del miembro.
- Reusar timestamp T3 para aviso DG: cursor leído puede perder el aviso futuro.
- Copiar cotizaciones a archivo eterno: contradice retirada #44 y exige nueva
  decisión de retención; snapshot solo metadata con disponibilidad actual.
