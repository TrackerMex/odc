---
feature: "odc-weekly-purchase-batches"
status: draft
tags: [backend, frontend, odc, spec]
---

# Tareas — [[odc-weekly-purchase-batches]]

> Plan de implementación futura de [[requirements]]. No ejecutar mientras no
> exista aprobación humana de esta spec y #44 no esté implementada/verificada.
> No se escribe código ni se ejecuta SQL durante la preparación de la spec.

## Preparación y disciplina

- [ ] Confirmar gate humano, #44 verde y baseline `./init.sh`; leer el estado
  actualizado de partidas/IVA/cotizaciones y las convenciones.
- [ ] Concretar en [[design]] el orden global de locks compatible con ticket ->
  ODC, incluyendo rutas de edición, cotizaciones, recuperación, flujo individual
  y concentrados; definir restricciones, versiones e inyección de puertos sin
  transacciones anidadas ni I/O del proveedor dentro de una transacción.
- [ ] Elegir número SQL libre posterior a #44; preparar PostgreSQL aislado y
  pruebas HTTP/navegador con stack completo, nunca una base compartida; documentar
  aplicación SQL manual sin auto-run, respaldo y confirmación de ambiente antes
  de cualquier ejecución compartida futura.

Para **cada R-id**, el ciclo siguiente es obligatorio: observar el test rojo por
el comportamiento faltante (no por error de entorno/import), hacer un commit
**solo de tests** `test(purchase-batches): ... (Rn)`, después implementación mínima
y commit verde separado `feat(purchase-batches): ... (Rn)`, y refactor con tests
verdes. No mezclar tests/código en el primer commit ni declarar rojo sin ejecutar.
Nombrar suites `R<n>: ...`; actualizar [[traceability]] al conseguir cada verde
con tests reales y hashes. Añadir pruebas unitarias, HTTP, PostgreSQL y UI según
la matriz indicada; los mocks no prueban atomicidad ni concurrencia real.

## R1 — Selección de ODC propias guardadas

- [ ] (1) Test rojo y commit solo tests: elegibilidad por propietario/estado,
  pendientes antiguas, dos borradores sin reserva, selección paginada explícita,
  vacío guardable y ausencia de edición/IVA implícitos (unit/HTTP/UI).
- [ ] (2) Implementación mínima y commit verde separado: puertos/consulta,
  borrador y selección persistida; usar shadcn/ui tras descubrir componentes.
- [ ] (3) Refactor con tests verdes; completar trazabilidad R1.

## R2 — Fecha de referencia y timestamp real

- [ ] (1) Test rojo y commit solo tests: referencia jueves válida/inválida,
  envío en otro día, IDs distintos en igual semana y SSR/cliente en medianoche
  MX y zonas distintas, sin desplazamiento de fecha calendario.
- [ ] (2) Implementación mínima y commit verde separado: fecha calendario y
  timestamp servidor independientes, UI etiquetada y sin ventana de envío.
- [ ] (3) Refactor con tests verdes; completar trazabilidad R2.

## R3 — Envío atómico

- [ ] (1) Test rojo y commit solo tests: vacío/duplicados/ajena/inexistente,
  versión obsoleta, estado no elegible, conflicto documental/activo, fallo en
  miembro intermedio y rollback; PG confirma N transiciones/historiales o cero.
- [ ] (2) Implementación mínima y commit verde separado: unidad transaccional,
  snapshot, T2/T10 y borrador inmutable, sin loop de updates independientes.
- [ ] (3) Refactor con tests verdes; completar trazabilidad R3.

## R4 — Snapshot e importes históricos

- [ ] (1) Test rojo y commit solo tests: partidas ordenadas, comentarios,
  proveedor, metadata documental, tasas 0/1600, sumas límite/desbordamiento y
  categorías; editar/pagar/reenviar no cambia snapshot/totales; versión histórica
  distinta de versión vigente para decisiones.
- [ ] (2) Implementación mínima y commit verde separado: snapshot inmutable,
  sumas seguras derivadas del ledger y DTOs sin URLs/storage keys.
- [ ] (3) Refactor con tests verdes; completar trazabilidad R4.

## R5 — Administración por miembro

- [ ] (1) Test rojo y commit solo tests: T3/T4 por ODC, permisos y self-review,
  motivo vacío/espacios, decisión doble y tres ODC mixtas sin aprobar lote.
- [ ] (2) Implementación mínima y commit verde separado: coordinador Admin,
  transición reutilizada, decisión/historial y liberación individual al rechazo.
- [ ] (3) Refactor con tests verdes; completar trazabilidad R5.

## R6 — Gate y liberación única DG

- [ ] (1) Test rojo y commit solo tests: DG antes de última decisión por
  HTTP directo y pestaña antigua, tres ODC (aprueba dos/rechaza una), última
  decisión y todos rechazados; PG con dos últimas decisiones paralelas verifica
  exactamente una liberación/entrega o ninguna si no hay aprobadas.
- [ ] (2) Implementación mínima y commit verde separado: gate servidor en
  todas las rutas y liberación/cierre desde ledger en la misma transacción.
- [ ] (3) Refactor con tests verdes; completar trazabilidad R6.

## R7 — DG por ODC y pago inmediato

- [ ] (1) Test rojo y commit solo tests: permisos/self-review, rechazada Admin
  no accionable, motivo DG inválido, decisiones individuales; A aprobada permite
  pago por otro Ops autorizado mientras C sigue pendiente y luego es rechazada.
- [ ] (2) Implementación mínima y commit verde separado: T5/T6, registro por
  miembro y cierre derivado sin cambiar permisos existentes de pago.
- [ ] (3) Refactor con tests verdes; completar trazabilidad R7.

## R8 — Rechazo, corrección y otro intento

- [ ] (1) Test rojo y commit solo tests: rechazo Admin y DG con otros miembros
  pendientes, edición/reenvío antes de cierre anterior, vínculo a origen,
  snapshots/motivos conservados y nueva PENDIENTE_ADMIN sin reabrir revisión vieja.
- [ ] (2) Implementación mínima y commit verde separado: liberar pertenencia
  del rechazado y mantener ledger previo; nueva revisión única y versión vigente.
- [ ] (3) Refactor con tests verdes; completar trazabilidad R8.

## R9 — Acceso y rutas individuales

- [ ] (1) Test rojo y commit solo tests: matriz creador/otro Ops/Admin/DG por
  etapa, 401/403/404 según política, acceso por ID, ODC visible antes del gate
  sin acceso batch/acción, rutas individuales con activo -> 409 autorizado y
  legacy sin activo conserva submit/decisiones; carrera individual/envío.
- [ ] (2) Implementación mínima y commit verde separado: capacidades servidor,
  autorización batch y guard de coordinador atómico en todos los caminos.
- [ ] (3) Refactor con tests verdes; completar trazabilidad R9.

## R10 — Idempotencia y concurrencia real

- [ ] (1) Test rojo y commit solo tests: clave igual/payload igual o distinto,
  respuesta perdida/reinicio, doble envío, selección solapada, decisiones
  opuestas, últimas Admin paralelas y editar/adjuntar/retirar frente al envío;
  barreras y dos conexiones PG verifican ausencia de efectos parciales.
- [ ] (2) Implementación mínima y commit verde separado: constraints/CAS,
  locks en orden global, idempotencia durable y resultado recuperable.
- [ ] (3) Refactor con tests verdes; completar trazabilidad R10 y evidenciar
  orden de locks con todos los caminos reales de #44/ODC/concentrado.

## R11 — Bandejas, avisos y UI

- [ ] (1) Test rojo y commit solo tests: feed y contador sin T3 prematura,
  marcar leído antes de liberar conserva nueva entrega, una entrega por etapa
  sin doble conteo; filas/total/actionableTotal/prioridad/filtros/paginación,
  enlaces y contexto read-only, regresión legacy, UI real desktop/móvil.
- [ ] (2) Implementación mínima y commit verde separado: entregas durables,
  política de elegibilidad compartida, tipos/destinos/contador y resumen/tabla
  expandible/cotizaciones/motivos por ODC; errores, foco, teclado y refresh 409.
- [ ] (3) Refactor con tests verdes; completar trazabilidad R11 y evidencia
  visual en navegador con backend/PG, sin declarar verificación por mocks solos.

## R12 — Documentos y migración compatible

- [ ] (1) Test rojo y commit solo tests: retirada tras rechazo bloquea nuevas
  descargas históricas, snapshot conserva metadata con no disponible, permisos
  actuales y documento cruzado; migración/rollback PG aislado con ODC 0/1600,
  partidas, historial, cotizaciones, facturas y comprobantes existentes.
- [ ] (2) Implementación mínima y commit verde separado: resolución documental
  según #44 y SQL posterior de número libre, sin backfill artificial ni pérdida
  de datos ni ejecución automática al arrancar; documentar aplicación manual
  controlada y ejecutar regresiones HTTP/recuperación/pagos/UI en ambiente aislado.
- [ ] (3) Refactor con tests verdes; completar trazabilidad R12.

## Cierre futuro de implementación

- [ ] Ejecutar `./init.sh`, pruebas HTTP/PG aislado y Playwright con stack real;
  confirmar builds, tests sin regresión y lint verdes.
- [ ] Confirmar 12 filas sin pendientes en traceability, commits TDD separados,
  revisión independiente y CHECKPOINTS C1–C6 antes de marcar `done`.
- [ ] Documentar evidencias y lifecycle de progreso según AGENTS.md; no incluir
  despliegue, publicación ni cambios de #44 en este alcance.
