# impl: odc-quotation-attachments (backend)
Fecha: 2026-12-18 16:00 America/Mexico_City

## Archivos creados

Rutas del módulo relativas a `backend/src/modules/odc/`.

- `application/dto/upload-quotation.dto.ts` valida el UUID de operación.
- `application/use-cases/upload-quotation.usecase.ts`, `get-quotations.usecase.ts` y `remove-quotation.usecase.ts` autorizan las operaciones y coordinan almacenamiento y recuperación.
- `domain/repositories/quotation.repository.ts` define el resumen y el puerto de persistencia.
- `infrastructure/entities/quotation.orm-entity.ts` y `infrastructure/repositories/quotation.typeorm.repository.ts` implementan asociación, consulta, reserva y retirada.
- `infrastructure/controller/quotations.controller.ts` y `quotations.http.spec.ts` exponen y prueban las rutas con Nest, guards y Multer.
- `backend/scripts/sql/042-odc-quotations.sql` agrega asociaciones, restricciones e índices de recuperación.
- `backend/test/odc-quotations.e2e-spec.ts` y `backend/test/odc-quotations-migration.e2e-spec.ts` prueban persistencia y migración en PostgreSQL.

## Archivos modificados

- `odc.module.ts` registra entidades, controlador, repositorio y casos de uso.
- `domain/entities/purchase-order.entity.ts` y `infrastructure/mappers/odc-response.mapper.ts` incorporan resúmenes públicos.
- `domain/repositories/purchase-order.repository.ts` e `infrastructure/entities/odc-file-upload.orm-entity.ts` extienden los tickets.
- `infrastructure/repositories/purchase-order.typeorm.repository.ts` carga resúmenes por lote y protege referencias durante la recuperación.
- `infrastructure/controller/odc.controller.ts` comparte actor y traducción de errores. `odc-upload.validation.ts` permite elegir UTF-8 para cotizaciones.
- `backend/test/odc-concurrent-updates.e2e-spec.ts` y `backend/test/odc-orphan-file-recovery.e2e-spec.ts` registran las entidades necesarias en sus esquemas aislados, incluidas las partidas que faltaban en recuperación.
- `specs/odc-quotation-attachments/traceability.md` y `progress/current.md` registran los ciclos y el relevo.

## Requisitos cubiertos

| Requisito | Prueba | Commit de prueba → implementación |
|---|---|---|
| R1 | `odc-quotations.e2e-spec.ts::R1: multiple quotations on saved orders` y `quotations.http.spec.ts::R1: preserves readable UTF-8 filenames from browsers` | b09ae2e → 45bc293 y 16e321f → e272b85 |
| R2 | `quotations.http.spec.ts::R2: quotation multipart boundary` | 32a71f7 → 2dbbab8 |
| R3 | `quotations.http.spec.ts::R3: authenticated quotation visibility and delivery` y `odc-quotations.e2e-spec.ts::R3: quotation ownership` | 8a6d6a9, 88cd1af → 39a7619 |
| R4 | `odc-quotations.e2e-spec.ts::R4: atomic removal and durable cleanup` | b1bb4ac → 08b2df9 |
| R5 | `odc-quotations.e2e-spec.ts::R5: recovery, replay and concurrent writes` | 7194fe8 → 33369f2. ce3e716 corrige el tipado del doble de prueba |
| R6 API | `odc-quotations.e2e-spec.ts::R6: safe quotation DTOs` | fcb947c → af7242a |
| R7 | `odc-quotations-migration.e2e-spec.ts::R7: quotation migration after VAT` | 69bc547, 0582fa2 → 9285706 |

## Decisiones de diseño

- El ticket privado y el UUID público son distintos. La reserva usa ODC, creador, UUID de operación y SHA-256 de nombre saneado, MIME y bytes. Se conserva el UUID de una asociación retirada para impedir su recreación accidental.
- La transacción actualiza versión y fecha de la ODC, comprueba creador, estado y versión, y modifica asociación y ticket. Mantiene partidas, importes, proveedor e historial. El proveedor queda fuera de los bloqueos.
- La retirada reactiva el ticket original para conservar su prueba de propiedad. El worker existente vuelve a comprobar referencias de los tres tipos y emplea `deleteIfOwned`. Un fallo del proveedor después de desvincular deja trabajo durable.

## Contrato de API para el frontend

Todas las rutas usan la cookie de sesión `odc_session`. Enviar credenciales. Los parámetros `:id` (ODC) y `:quotationId` son UUID. Las rutas de lectura aplican la visibilidad de `GET /api/odcs/:id`. En BORRADOR solo lee su creador. En los demás estados, incluida RECHAZADA, pueden leer DIRECTOR_OPS, ADMINISTRACION y DIRECTOR_GENERAL. Solo DIRECTOR_OPS creador puede escribir en BORRADOR o RECHAZADA.

| Método y ruta | Permiso y solicitud | Éxito | Errores previstos |
|---|---|---|---|
| `GET /api/odcs/:id/quotations` | Lectura, sin cuerpo | 200, arreglo de resúmenes | 400, 401, 403, 404 |
| `POST /api/odcs/:id/quotations` | Escritura, multipart descrito abajo | 201, un resumen, también al repetir una operación confirmada en estado editable | 400, 401, 403, 404, 409, 413, 502 |
| `DELETE /api/odcs/:id/quotations/:quotationId` | Escritura, sin cuerpo | 204, sin cuerpo | 400, 401, 403, 404, 409 |
| `GET /api/odcs/:id/quotations/:quotationId/file` | Lectura, sin cuerpo | 302, cabecera `Location` con URL temporal | 400, 401, 403, 404, 502 |

```ts
type Quotation = { id: string; name: string }
type OdcQuotationFields = { quotations: Quotation[] }
```

El detalle, cada elemento de `GET /api/odcs` y las respuestas de creación, edición y transición que devuelven una ODC incluyen `quotations`, siempre un arreglo, vacío o en orden de creación con desempate por UUID. Las proyecciones de tablero y resumen mensual conservan su contrato. POST de cotización devuelve directamente `{ id, name }`. GET de cotizaciones devuelve directamente `[{ id, name }]`. No hay URL ni referencia interna en estos objetos.

Guardar explícitamente la ODC nueva antes de adjuntar. Enviar un `FormData` por archivo, con exactamente dos partes. `file` es el archivo con nombre UTF-8, de 1 a 10 485 760 bytes inclusive, MIME `application/pdf`, `image/jpeg` o `image/png` y firma coincidente. `operationId` es texto UUID v4 generado con `crypto.randomUUID()` una vez por selección individual. El navegador establece el boundary. No enviar versión ni otros campos. El nombre mostrado elimina rutas y caracteres de control y se limita a 255 unidades UTF-16.

Procesar la selección en serie para evitar conflictos de versión. Conservar la misma clave, nombre, MIME y bytes al reintentar una respuesta incierta. Un 409 requiere refrescar la lista y el estado. Una operación en curso debe terminar o ser recuperada antes del reintento. Una operación retirada o con contenido distinto no se puede reutilizar. Una nueva selección lleva clave nueva. Después de retirar, refrescar la lista incluso si se perdió la respuesta.

Para abrir el documento, navegar desde un enlace autenticado a la ruta `/file` tras la acción del usuario. El navegador sigue el 302. La URL firmada dura cinco minutos y puede seguir funcionando tras la retirada hasta caducar o eliminarse el objeto. Pedir una nueva entrega en cada apertura.

400 indica UUID, multipart, archivo o firma inválidos. 401 indica sesión ausente o inválida. 403 corresponde a restricción de rol, propiedad o borrador privado. 404 indica ODC inexistente o documento ausente, retirado o de otra ODC. 409 indica estado, concurrencia o clave en conflicto. 413 indica exceso de tamaño. 502 corresponde a `FileStorageUnavailableError`. Los errores no tipados de infraestructura pueden devolver 500. Mostrar el fallo por archivo y reconciliar la lista antes de repetir. Los errores Nest usan `statusCode` y `message` de tipo texto o arreglo de textos.

## Despliegue y compatibilidad

Aplicar 042 una vez sobre el esquema con 038, partidas y 041, con copia de seguridad, escrituras y workers detenidos. Ejecutar el SQL completo con parada ante error. La transacción revierte también el DDL. Desplegar el backend compatible antes de reanudar workers. Si se revierte la aplicación, conservar las tablas y mantener detenidos los workers antiguos hasta reconciliar los tickets. No se aplicó a ninguna base compartida.

## Output de build

Extracto de `fnm exec --using v24.24.0 ./init.sh` con pnpm 10.34.6.

```text
> nest build
> vite build
✓ built in 1.58s
✓ built in 511ms
✅ Build exitoso
```

## Output de tests

```text
ℹ tests 34
ℹ pass 34
ℹ fail 0
Test Suites: 87 passed, 87 total
Tests:       964 passed, 964 total
Test Files  41 passed (41)
Tests  707 passed (707)
✅ Tests pasados
✅ Lint sin errores
✅ Todo verde. Listo para trabajar.
```

Pruebas adicionales con `ODC_TEST_DATABASE_URL` en PostgreSQL 16 aislado, puerto 55444. Contenedor `odc-test-44` detenido y eliminado.

```text
> jest --config ./test/jest-e2e.json --runInBand odc-
Test Suites: 7 passed, 7 total
Tests:       76 passed, 76 total
```

## Notas para el reviewer

- El alcance de R6 termina en API y DTO. Quedan pendientes el frontend, las pruebas visuales y la revisión independiente. La feature sigue en curso.
- Se probó con almacenamiento simulado y PostgreSQL real. No se contactó a Cloudinary. Confirmar en despliegue el soporte de entrega autenticada y borrado por identificador de activo.
- La comprobación adicional `tsc --noEmit` incluye pruebas que el build de Nest excluye. Dio los mismos 69 diagnósticos en la base anterior a b09ae2e y en el resultado, comparados sin números de línea. Son incompatibilidades de tipos en tests existentes. El build, Jest y lint del harness pasan.
- Se verificaron tanto la recuperación después de perder la respuesta como el rollback de 042 por colisión del último índice. Revisar especialmente que todos los workers se actualicen antes de admitir cargas.
