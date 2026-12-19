---
feature: "odc-quotation-attachments"
status: draft        # draft | approved
tags: [backend, frontend, odc, spec]
---

# Trazabilidad — [[odc-quotation-attachments]]

| Requisito | Test (archivo::nombre) | Commit (hash + mensaje) |
|---|---|---|
| R1 | backend/test/odc-quotations.e2e-spec.ts::R1: multiple quotations on saved orders + quotations.http.spec.ts::R1: preserves readable UTF-8 filenames from browsers | b09ae2e test(odc-quotation-attachments): cover multiple persisted quotations and historical VAT (R1) / 45bc293 feat(odc-quotation-attachments): persist individual quotations without editing fiscal data (R1) / 16e321f test(odc-quotation-attachments): reproduce misdecoded Spanish quotation filenames (R1) / e272b85 feat(odc-quotation-attachments): decode browser quotation filenames as UTF-8 (R1) |
| R2 | backend/src/modules/odc/infrastructure/controller/quotations.http.spec.ts::R2: quotation multipart boundary | 32a71f7 test(odc-quotation-attachments): exercise multipart parser and inclusive size bound (R2) / 2dbbab8 feat(odc-quotation-attachments): validate quotation multipart input with shared upload controls (R2) |
| R3 | quotations.http.spec.ts::R3: authenticated quotation visibility and delivery + odc-quotations.e2e-spec.ts::R3: quotation ownership | 8a6d6a9 test(odc-quotation-attachments): check visibility roles and cross-order delivery (R3) / 88cd1af test(odc-quotation-attachments): assert the existing transition error by class (R3) / 39a7619 feat(odc-quotation-attachments): authorize visible quotation lists and temporary redirects (R3) |
| R4 | backend/test/odc-quotations.e2e-spec.ts::R4: atomic removal and durable cleanup + quotations.http.spec.ts::R4: only OPS can request removal | b1bb4ac test(odc-quotation-attachments): verify rollback and retryable owned cleanup on removal (R4) / 08b2df9 feat(odc-quotation-attachments): detach atomically and requeue the original ownership ticket (R4) |
| R5 | backend/test/odc-quotations.e2e-spec.ts::R5: recovery, replay and concurrent writes · backend/test/odc-quotations.e2e-spec.ts::identifies only the confirmed operation after response loss and submission by another session | 7194fe8 test(odc-quotation-attachments): simulate lost responses, restarts and competing writes (R5) / 33369f2 feat(odc-quotation-attachments): reserve scoped upload operations and replay committed results (R5) / ce3e716 test(odc-quotation-attachments): simulate lost commit acknowledgement through a second connection (R5) / 615e15e test → 2e30a69 feat (confirmed retries after submission) |
| R6 | backend/test/odc-quotations.e2e-spec.ts::R6: safe quotation DTOs · frontend/src/components/odc/odc-form.test.tsx::R6: optional quotation editing + odc-detail.test.tsx::R6: quotation review by role | fcb947c test(odc-quotation-attachments): require safe quotation summaries across ODC responses (R6) / af7242a feat(odc-quotation-attachments): include public quotation summaries in ODC responses (R6) / 874d7d6 test(odc-quotation-attachments): cover optional uploads, recovery and role-based review (R6) / 6b6ffc8 test(odc-quotation-attachments): use a deferred response compatible with the TypeScript target (R6) / 8b43023 feat(odc-quotation-attachments): manage optional quotations and show them during review (R6) |
| R7 | backend/test/odc-quotations-migration.e2e-spec.ts::R7: quotation migration after VAT | 69bc547 test(odc-quotation-attachments): exercise production DDL, historical rows and rollback (R7) / 0582fa2 test(odc-quotation-attachments): serialize migration snapshots on the pinned connection (R7) / 9285706 feat(odc-quotation-attachments): migrate quotation associations and recovery tickets atomically (R7) |

El implementador actualizará cada fila; el reviewer no aprueba si alguna
permanece pendiente. Convención: `feat(odc-quotation-attachments): <desc> (R1)`.
