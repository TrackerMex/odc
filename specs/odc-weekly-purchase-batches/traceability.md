---
feature: "odc-weekly-purchase-batches"
status: draft
tags: [backend, frontend, odc, spec]
---

# Trazabilidad — [[odc-weekly-purchase-batches]]

| Requisito | Test (archivo::nombre) | Commit (hash + mensaje) |
|---|---|---|
| R1 — Selección explícita | pendiente | pendiente |
| R2 — Referencia jueves y envío real | pendiente | pendiente |
| R3 — Envío atómico | pendiente | pendiente |
| R4 — Snapshot y totales | pendiente | pendiente |
| R5 — Decisión Admin por ODC | pendiente | pendiente |
| R6 — Gate y liberación DG | pendiente | pendiente |
| R7 — Decisión DG y pago inmediato | pendiente | pendiente |
| R8 — Corrección y reenvío | pendiente | pendiente |
| R9 — Acceso y compatibilidad individual | pendiente | pendiente |
| R10 — Idempotencia y concurrencia | pendiente | pendiente |
| R11 — Bandejas, avisos y presentación | pendiente | pendiente |
| R12 — Documentos y migración | pendiente | pendiente |

Regla: el reviewer no aprueba la implementación si alguna fila queda
"pendiente". Todas lo están porque esto es una spec sin implementar.
Convención de commit: `feat(purchase-batches): <desc> (R1,R2)`; registrar también
el commit solo tests de cada ciclo según [[tasks]]. El implementer actualiza esta
tabla tras cada commit verde y el reviewer valida tests con R-id y evidencias
reales (ver [[../../docs/specs|specs]] y [[../../CHECKPOINTS|CHECKPOINTS]] C5).
