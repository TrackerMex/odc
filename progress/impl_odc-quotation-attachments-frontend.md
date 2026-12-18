# impl: odc-quotation-attachments (frontend)
Fecha: 2026-12-18 16:10 America/Mexico_City

## Archivos creados

- `frontend/src/components/odc/odc-quotations.tsx` contiene la lista de consulta y el editor con selección múltiple, resultados, reintentos y retirada.
- Seis capturas en `progress/assets/odc-quotation-attachments/`, descritas abajo.

## Archivos modificados

- `frontend/src/lib/odc.ts` define Quotation, exige quotations en Odc y comparte la regla de edición de la ruta.
- `frontend/src/lib/api.ts` usa el cliente autenticado para listar, adjuntar y retirar. Acepta 204 sin intentar leer JSON y construye el enlace de entrega.
- `frontend/src/routes/_authenticated/odcs/$id.tsx` reutiliza el permiso y diferencia el título del borrador del de una corrección.
- En `frontend/src/components/odc/`, `odc-form.tsx` sincroniza documentos con el detalle conservando los campos en edición y `odc-detail.tsx` muestra documentos o estado vacío junto a las acciones de revisión.
- En ese directorio, `odc-form.test.tsx` y `odc-detail.test.tsx` cubren R6. Se añadió la colección vacía a las ODC de prueba de ambos y de `admin-budget-actions.test.tsx`, `general-approval-actions.test.tsx`, `odc-hydration.test.tsx`, `odc-upload-history.test.tsx`, `payment-evidence-form.test.tsx`, `register-payment-form.test.tsx` y `upload-invoice-form.test.tsx`.
- `specs/odc-quotation-attachments/traceability.md` registra R6. `progress/current.md` deja el relevo.

## Requisitos cubiertos

- R6 · `odc-form.test.tsx::R6: optional quotation editing` y `odc-detail.test.tsx::R6: quotation review by role`. Rojo en 874d7d6 con nueve fallos. En 6b6ffc8 se sustituyó Promise.withResolvers por una promesa compatible con el objetivo TypeScript del proyecto y se volvió a verificar el fallo. Implementación en 8b43023. Los 12 casos pasan.

## Decisiones de diseño

- El contrato procede de `progress/impl_odc-quotation-attachments-backend.md`. Cada archivo conserva su UUID v4 y su File para reintentar en la misma sesión del formulario. Se consulta la lista antes de repetir y se identifica el resultado por ID, incluso si ya estaba asociado.
- Un 409 recarga la ODC completa porque incluye estado y documentos. Tras una retirada se consulta la colección aun si se perdió la respuesta. Adjuntar no invoca persist ni submit. El guardado y el envío se deshabilitan durante la operación para evitar carreras locales.
- Se consultó el catálogo @shadcn mediante el MCP instalado. Input, Label, Button y buttonVariants aportan los controles. Los enlaces abren la ruta autenticada en otra pestaña al activarlos. Los errores se anuncian con alert y el progreso con aria-live.

## Verificación visual

Playwright con Google Chrome, idioma es-MX. Sin credenciales de Cloudinary, se simularon las respuestas con un servidor local para SSR e interceptación de Playwright para el navegador. No se usó el proveedor. Se verificó que el ancho del documento coincide con el viewport en los seis casos. Tab desde el selector lleva al primer enlace con anillo visible.

| Captura | Contenido |
|---|---|
| `progress/assets/odc-quotation-attachments/formulario-1440.png` | Rechazada, tres documentos, una carga confirmada y un error de archivo inválido. Resumen a la derecha. |
| `progress/assets/odc-quotation-attachments/formulario-375.png` | Mismo resultado parcial, acciones debajo de cada nombre y foco visible en Consultar. |
| `progress/assets/odc-quotation-attachments/detalle-con-1440.png` | Administración puede consultar dos documentos antes de validar el presupuesto. |
| `progress/assets/odc-quotation-attachments/detalle-con-375.png` | El nombre largo ocupa varias líneas y se mantienen los enlaces de consulta. |
| `progress/assets/odc-quotation-attachments/detalle-sin-1440.png` | Dirección General ve el estado vacío y puede aprobar la compra. |
| `progress/assets/odc-quotation-attachments/detalle-sin-375.png` | Estado vacío, aprobación y rechazo en una columna. |

## Output de build

Extracto de `fnm exec --using v24.24.0 ./init.sh`, pnpm 10.34.6.

```text
> nest build
> vite build
✓ built in 1.62s
✓ built in 555ms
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
Tests  719 passed (719)
✅ Tests pasados
✅ Lint sin errores
✅ Todo verde. Listo para trabajar.
```

## Notas para el reviewer

- El init inicial pasó con 707 pruebas de frontend. Una ejecución adicional de Vitest durante las capturas se interrumpió con código 143. El init final ejecutó toda la suite correctamente tras detener los servicios. Se comprobó el cierre de los puertos y del contenedor db.
- La comprobación adicional de frontend con `tsc --noEmit` sigue dando los mismos 16 diagnósticos anteriores al cambio, comparados sin números de línea. ESLint del componente nuevo pasó.
- Revisar en especial la recuperación de un POST confirmado con respuesta perdida, el 204 de DELETE y la conservación de campos locales. Los enlaces apuntan al endpoint de entrega. La redirección real y la descarga en Cloudinary no se verificaron en navegador.
- La feature sigue en curso para revisión independiente. No se modificaron backend, requisitos aprobados ni feature_list.json.
