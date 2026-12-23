# impl: odc-quotation-attachments — correcciones 1

Fecha: 2026-12-18, zona America/Mexico_City. Feature 44 en `feat/odc-quotation-attachments`, base de la ronda `95540a8`.

## Archivos creados

- `progress/impl_odc-quotation-attachments-fix1.md` recoge la evidencia de esta ronda.

## Archivos modificados

- `backend/test/odc-quotations.e2e-spec.ts` reproduce la respuesta perdida, el envío por otra conexión y los reintentos.
- `backend/src/modules/odc/application/use-cases/upload-quotation.usecase.ts` separa la autorización del creador y la comprobación del estado. Conserva la comprobación completa para retirar.
- `backend/src/modules/odc/domain/repositories/quotation.repository.ts` define la consulta de una confirmación.
- `backend/src/modules/odc/infrastructure/repositories/quotation.typeorm.repository.ts` busca en una sola consulta el ticket asociado y su cotización vigente.
- `frontend/src/components/odc/odc-form.test.tsx` amplía el caso de conflicto de uno a cinco archivos.
- `frontend/src/components/odc/odc-quotations.tsx` conserva los resultados, indica los archivos omitidos y permite resolver respuestas inciertas.
- `specs/odc-quotation-attachments/traceability.md` registra cada ciclo. `progress/current.md` conserva la sesión activa y el relevo.

## Requisitos cubiertos

| Requisito y prueba | Rojo | Verde | Trazabilidad |
|---|---|---|---|
| R5 · `backend/test/odc-quotations.e2e-spec.ts::identifies only the confirmed operation after response loss and submission by another session` | `615e15e` | `2e30a69` | `0610cf7` |
| R5 y R6 · `frontend/src/components/odc/odc-form.test.tsx::R5,R6: keeps every batch outcome until acknowledgement and retries only the uncertain operation after submission` | `efd65d5` | `cc97ed7` | `e6f0c27` |

El primer rojo recibió `InvalidStatusTransitionError` durante la repetición confirmada. Después pasaron las 14 pruebas de cotizaciones. El segundo rojo no encontró el diálogo de resultados. Pasaron los 40 casos del formulario y, tras limitar los éxitos a la selección actual, los 10 del grupo de cotizaciones.

## Decisiones de diseño

El creador DIRECTOR_OPS satisface la visibilidad del borrador y de los demás estados. Se comprueban existencia, rol y autoría antes de consultar el resultado. En una orden no editable solo se lee la asociación por ODC, creador, operación, huella de nombre saneado, MIME y bytes, UUID de cotización y ticket. La respuesta contiene únicamente `id` y `name`. Las escrituras mantienen las comprobaciones transaccionales de estado y versión de R1 y R5.

Se difiere la propagación de la orden cerrada hasta cerrar el diálogo de shadcn, ya usado por el formulario y consultado en el MCP local. Así el editor conserva los objetos File y sus claves sin trasladarlos a la ruta ni duplicar el estado en la vista de detalle. El diálogo bloquea la interacción con el formulario y muestra el resultado incluso si el archivo aún no se había enviado. Al reintentar desde el resumen se usa la misma operación sobre la orden recién consultada. Los resultados duran hasta cerrar el resumen o abandonar la página.

## Respuesta a cada observación de la revisión

1. **R5 y R6.** La prueba verifica un éxito, un archivo inválido, una respuesta incierta, el conflicto y un archivo sin procesar. Comprueba que se detienen las solicitudes, que solo se puede repetir la operación incierta con el mismo archivo y UUID y que el estado se propaga al elegir «Ver orden».
2. **R5.** PostgreSQL identifica el UUID correcto entre dos homónimas tras el envío. La prueba compara la orden y el número de tickets antes y después, y cuenta las cargas al proveedor simulado. Verifica 409 para operación nueva, pendiente, retirada o con otros bytes y 403 para otro creador o rol mediante el traductor HTTP real de errores de dominio.
3. **C4.** Cada nuevo commit de prueba contiene solo pruebas y precede a su implementación. El nuevo feat R5 `2e30a69` también es posterior a `ce3e716`. Queda a criterio del reviewer la excepción histórica de que `ce3e716` ajustó el doble después de `33369f2`.
4. **C5.** Cada ciclo tiene su commit de matriz inmediatamente después del feat. El registro agrupado anterior en `23282f6` y `a2ea2ae` sigue como excepción histórica para el reviewer. No se reescribió el historial.

## Notas para el reviewer

El init inicial pasó tras añadir el directorio local de fnm al PATH. Una ejecución de cierre terminó con señal 143 durante lint después de pasar los tests. Se repitió el comando completo. En Chrome con Playwright se montó el editor aislado con API simulada y estilos de producción. Tras corregir la resolución del módulo simulado y la lectura de la salida de Vite en el ensayo en memoria, se comprobó el diálogo con cuatro archivos, uno de nombre largo, y el paso a la vista enviada. A 375 y 1440 px el ancho de contenido coincidió con el disponible (343 y 448 px). No se contactó a Cloudinary.

## Output de build

Extractos de `fnm exec --using v24.24.0 ./init.sh`, código 0.

```text
> nest build
> vite build
vite v8.1.5 building client environment for production...
✓ 4063 modules transformed.
✓ built in 1.55s
vite v8.1.5 building ssr environment for production...
✓ 182 modules transformed.
✓ built in 540ms
✅ Build exitoso
```

## Output de tests y lint

```text
ℹ tests 34
ℹ pass 34
ℹ fail 0
Test Suites: 87 passed, 87 total
Tests:       964 passed, 964 total
 Test Files  41 passed (41)
      Tests  719 passed (719)
✅ Tests pasados
✅ Lint sin errores
✅ Todo verde. Listo para trabajar.
```

## Output de e2e

En `backend/`, sin `DATABASE_URL` y con `ODC_TEST_DATABASE_URL` apuntando a `odc_test` en 127.0.0.1:32771, se ejecutó `COREPACK_ENABLE_NETWORK=0 fnm exec --using v24.24.0 corepack pnpm@10.34.6 exec jest --config ./test/jest-e2e.json --runInBand odc-` con código 0. Se usó la imagen local `postgres:16-alpine` con `--pull=never`. Se detuvo y eliminó el contenedor 130afc6385d3 con sus volúmenes y se comprobó su ausencia.

```text

Test Suites: 7 passed, 7 total
Tests:       77 passed, 77 total
Snapshots:   0 total
Time:        6.306 s, estimated 8 s
Ran all test suites matching odc-.
```
