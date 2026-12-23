# impl: odc-quotation-attachments — corrección 2

2026-12-18 18:57, America/Mexico_City. Feature 44 en `feat/odc-quotation-attachments`, base `c337c09`.

## Archivos y ciclo R5/R6

- `be52563` añade únicamente `frontend/src/components/odc/odc-form.test.tsx::R5,R6: resumes editing and retries the same uncertain upload after rejection during reconciliation` al conjunto de pruebas. Con el formulario, editor y diálogo reales y fetch simulado, A pierde la respuesta, B recibe 409 y el GET devuelve PENDIENTE_ADMIN. El siguiente POST de A recibe 409 y su GET devuelve RECHAZADA. El rojo falló al buscar el reintento de A en el resumen (`expected null to be truthy`). La prueba comprueba además el cierre, el selector habilitado, la identidad del File y del UUID en los tres POST de A, un único enlace al confirmar y el resultado de B todavía visible.
- `a6e8b7a` modifica únicamente `frontend/src/components/odc/odc-quotations.tsx`. Pasaron 41/41 casos del formulario y, tras refactorizar, 11/11 del grupo de cotizaciones.
- `7776e47` actualiza R5 y R6 en `specs/odc-quotation-attachments/traceability.md` inmediatamente después del verde. Las siete filas tienen pruebas y commits.
- Se creó este informe y se registraron inicio y relevo en `progress/current.md`.

## Decisión y justificación

El resumen guarda la última orden reconciliada. Tanto «Ver orden» como el cierre del diálogo limpian ese estado local y entregan la orden al padre cuando termina la solicitud. Así el padre puede mostrar el detalle si la orden dejó de ser editable. Si sigue siendo editable o vuelve a serlo, React conserva el editor por ID, con los resultados y operaciones del lote. Esto evita depender del desmontaje para cerrar.

La incertidumbre pertenece a la operación. Un conflicto posterior, incluso si la orden sigue sin admitir cambios, no confirma qué pasó con la carga original. Se conserva el reintento con el mismo File y UUID hasta recibir el resultado, que se incorpora una sola vez por ID. La operación de B sin respuesta perdida sigue mostrando su conflicto. Como en fix1, el estado es local y dura mientras el editor permanece montado.

## Output de build

Ambas ejecuciones de `fnm exec --using v24.24.0 ./init.sh` terminaron con código 0 tras incluir el directorio de fnm en PATH. Extractos del cierre con Corepack sin red y pnpm 10.34.6.

```text
> nest build
> vite build
✓ 4063 modules transformed.
✓ built in 1.53s
✓ 182 modules transformed.
✓ built in 541ms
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
      Tests  720 passed (720)
✅ Tests pasados
✅ Lint sin errores
✅ Todo verde. Listo para trabajar.
```

## Notas para el reviewer

En Chrome con Playwright, editor y diálogo reales, CSS de producción y API simulada en memoria, se ensayó un conflicto adicional en PRESUPUESTO_APROBADO antes de RECHAZADA. Se corrigió la resolución del módulo simulado en el ensayo aislado de Vite. Escape a 375 px y «Ver orden» a 1440 px devolvieron el selector, A se confirmó con el mismo archivo y clave y B permaneció visible. El ancho visible y el de contenido del diálogo coincidieron en 343 y 448 px respectivamente. Sin cambios de backend ni e2e de PostgreSQL en esta ronda. La feature sigue en curso para revisión.
