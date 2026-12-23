# Historial de sesiones

> Bitácora append-only. Cada sesión cerrada agrega una entrada al final.
> No se editan entradas anteriores.

## Convención de archivos en progress/

Cada tipo de artefacto de sesión tiene su propio prefijo (observado y
consolidado a partir de proyectos reales que usan este harness):

| Archivo | Quién lo escribe | Contenido |
|---|---|---|
| `explore_<feature>.md` | `explorer` | Investigación previa a implementar una feature ambigua |
| `impl_<feature>.md` | `implementer` | Qué se creó/modificó, decisiones, output de build/tests |
| `review_<feature>.md` | `reviewer` | Veredicto (aprobado/rechazado) contra CHECKPOINTS.md |
| `qa_<feature>.md` | quien haga QA manual (opcional) | Resultados de verificación manual/exploratoria |

Formato de cada entrada de `history.md` (una por sesión cerrada):

```
## Sesión <fecha> — <feature> (id: <id>)

- **Feature:** <resumen>
- **Spec:** [[specs/<feature>/requirements|spec]]
- **Acciones:** <qué se hizo>
- **Resultado:** <build/tests, aprobado/rechazado>
- **Commits:** <hash(es) + mensaje(s)>
- **Estado final:** <in_progress|done>
```

---

_El historial comenzará aquí cuando se complete la primera sesión._

## Sesión 2026-07-18/19 — backend-foundation (id: 1)

- **Feature:** fundación del backend NestJS: ConfigModule global (.env raíz), TypeORM/Postgres vía factory, ValidationPipe whitelist, prefijo /api, puerto PORT|3001, GET /api/health, scaffold getHello eliminado
- **Spec:** [[specs/backend-foundation/requirements|spec]] (R1–R8, aprobada por humano 2026-07-18)
- **Acciones:** Fase 0 del plan maestro (stack, harness, backlog de 13 features) + spec_author + implementer (TDD, 1 corte por límite de sesión, reanudado) + reviewer
- **Resultado:** ./init.sh exit 0; 15 tests backend en verde; review APROBADO (C1–C6) → progress/review_backend-foundation.md
- **Commits:** 7187c59 harness, 16cc1f9 spec, b8d25eb..0699abd implementación por requisito (feat+docs por R-id)
- **Estado final:** done

## SesiÃ³n 2026-07-24 â€” odc-draft-editing (id: 15)

- **Feature:** habilitada la ediciÃ³n de ODCs `BORRADOR` desde el detalle para
  el creador con rol `DIRECTOR_OPS`; se reutilizan PATCH para guardar y submit
  para pasar a `PENDIENTE_ADMIN`, manteniendo la ediciÃ³n existente de `RECHAZADA`.
- **Spec:** [[specs/odc-draft-editing/requirements|spec]] (R1â€“R5,
  aprobada por humano 2026-07-24)
- **Acciones:** aprobaciÃ³n humana â†’ tests TDD de acceso y formulario â†’
  implementaciÃ³n en la ruta de detalle â†’ regresiÃ³n frontend/backend y build.
- **Resultado:** frontend 23 archivos/169 tests, backend 51 suites/436 tests,
  build frontend exitoso, `git diff --check` limpio e `./init.sh` exit 0;
  trazabilidad 5/5 completa.
- **Commits:** cambios sin commit (working tree)
- **Estado final:** done

## Sesión 2026-07-19 — auth-users (id: 2)

- **Feature:** módulos users + auth: entidad User pura, ORM entity + UserRepository (token string), seed idempotente de 3 usuarios (bcrypt, pnpm seed), login/logout/me con JWT 8h {sub, role} en cookie httpOnly odc_session, JwtAuthGuard global con @Public() (login/health), RolesGuard + @Roles()
- **Spec:** [[specs/auth-users/requirements|spec]] (R1–R11, aprobada por humano 2026-07-19)
- **Acciones:** spec_author → aprobación humana → implementer (TDD por requisito) → reviewer
- **Resultado:** ./init.sh en verde (15 suites, 63 tests, build + lint); review APROBADO (0 críticos, 0 mayores, 3 menores) → progress/review_auth-users.md; traceability 11/11 completa
- **Commits:** c2f934b spec, 7380749 deps, 8aa3630..5866e61 implementación por R-id, b55b768 lint, 5424c18 reporte
- **Estado final:** done

## Sesión 2026-07-19/20 — odc-create-draft (id: 3)

- **Feature:** módulo `odc` — entidad de dominio pura `PurchaseOrder` con `totalCents` calculado, máquina de estados completa T1–T10 (errores tipados 403/409), persistencia TypeORM `purchase_orders` + `odc_status_history` (update+historial en misma transacción), numeración `ODC-YYYY-NNNNN` con reintento ante colisión; endpoints POST crear borrador (DIRECTOR_OPS), POST submit (T2/T10, solo creador), PATCH editar (BORRADOR/RECHAZADA), GET lista paginada (BORRADOR visible solo al creador), GET detalle con historial
- **Spec:** [[specs/odc-create-draft/requirements|spec]] (R1–R13, aprobada por humano 2026-07-19)
- **Acciones:** spec_author → aprobación humana → implementer TDD por requisito (2 tandas: 1er implementer cortado por límite de sesión API a mitad de R12, 2do implementer reanudado con contexto exacto del corte, terminó R12+R13) → reviewer
- **Resultado:** ./init.sh en verde (29 suites, 220 tests, build+lint); review APROBADO (C1–C6, 0 bloqueantes, 1 nota cosmética en frontmatter de traceability.md) → progress/review_odc-create-draft.md; traceability 13/13 completa
- **Commits:** d25f170 spec, 76783c1..622bf4d implementación R1–R11, 7222ece..106ed32 implementación R12–R13, 401c470 reporte
- **Estado final:** done

## Sesión 2026-07-20 — odc-budget-validation (id: 4)

- **Feature:** endpoints T3/T4 sobre el módulo `odc` ya existente — `POST /api/odcs/:id/approve-budget` (ADMINISTRACION, PENDIENTE_ADMIN → PRESUPUESTO_APROBADO) y `POST /api/odcs/:id/reject` (ADMINISTRACION, `rejectionReason` obligatorio, PENDIENTE_ADMIN → RECHAZADA); reusa intacta la máquina de estados de dominio de `odc-create-draft` (T4/T6 comparten acción `reject` en el dominio, `/reject` queda mecánicamente listo para T6 cuando la feature 5 amplíe roles)
- **Spec:** [[specs/odc-budget-validation/requirements|spec]] (R1–R5, aprobada por humano 2026-07-20)
- **Acciones:** spec_author → aprobación humana → implementer TDD por requisito (sin cortes, 1 sola tanda) → reviewer, con verificación explícita del caso 403 vs 409 en R5 (PRESUPUESTO_APROBADO + actor ADMINISTRACION = 403 por mismatch de rol de T6, no 409)
- **Resultado:** ./init.sh en verde (32 suites, 256 tests, build+lint); review APROBADO (C1–C6, 0 observaciones) → progress/review_odc-budget-validation.md; traceability 5/5 completa; cero cambios en domain/repositorio (confirmado por diff)
- **Commits:** d3aef28 spec, d2399ac (R1,R2), c6bfbb0 (R3), 77713de (R4,R5), 4dff284 reporte
- **Estado final:** done

## Sesión 2026-07-20 — odc-purchase-approval (id: 5)

- **Feature:** endpoints T5/T6 sobre el módulo `odc` ya existente — `POST /api/odcs/:id/approve-purchase` (DIRECTOR_GENERAL, PRESUPUESTO_APROBADO → COMPRA_APROBADA, nuevo `ApprovePurchaseUseCase` calcado de `ApproveBudgetUseCase`) y ampliación de roles de `POST /api/odcs/:id/reject` a `@Roles('ADMINISTRACION', 'DIRECTOR_GENERAL')` para habilitar T6 (rechazo desde PRESUPUESTO_APROBADO); `RejectOdcUseCase`/`RejectOdcDto` sin cambios de código (ya agnósticos de rol desde la feature 4); dominio/repositorio sin diff en todo el ciclo
- **Spec:** [[specs/odc-purchase-approval/requirements|spec]] (R1–R7, aprobada por humano 2026-07-20)
- **Acciones:** spec_author (uso explícito de skill `nestjs-best-practices` para el diseño) → aprobación humana → implementer TDD por requisito → **reviewer RECHAZÓ en 1ra pasada**: el implementer había sobrescrito 2 describe blocks de test (R4/R5) que pertenecían a la feature 4 ya cerrada, rompiendo `specs/odc-budget-validation/traceability.md` → implementer de fix restauró ambos blocks verbatim desde el commit `8234e86`, ajustando solo la aserción `ROLES_KEY` (desactualizada por el propio R3 de esta feature) → reviewer 2da pasada: APROBADO
- **Resultado:** ./init.sh en verde (33 suites, 291 tests, build+lint); review APROBADO en revisión 2 (0 bloqueantes, 1 nota cosmética heredada sobre título de test) → progress/review_odc-purchase-approval.md; traceability 7/7 completa; traceability de odc-budget-validation reparada; cero cambios en domain/repositorio/auth (confirmado por diff)
- **Commits:** 30f1ce4 spec, 9be828a aprobación, 92acb63 (R1,R2), 485cc78 (R3), 13d0aa6 (R4-R7), 17ad3b5 reporte rechazo, c5632ba fix regresión traceability feature 4
- **Estado final:** done

## Sesión 2026-07-20 — odc-register-payment (id: 6)

- **Feature:** endpoint T7 sobre el módulo `odc` ya existente — `POST /api/odcs/:id/payment` (DIRECTOR_OPS, COMPRA_APROBADA → PAGO_REGISTRADO), nuevo `RegisterPaymentDto` (`paymentDate`/`paymentMethod` obligatorios, `paymentReference`/`paymentNotes` opcionales) y `RegisterPaymentUseCase` calcado de `RejectOdcUseCase`/`ApprovePurchaseUseCase`; sin chequeo de `createdById` (T7 no lo exige); dominio/repositorio/auth sin diff en todo el ciclo
- **Spec:** [[specs/odc-register-payment/requirements|spec]] (R1–R3, aprobada por humano 2026-07-20; nota: spec_author había auto-marcado el checkbox de aprobación, corregido por el leader al registrar la aprobación humana real)
- **Acciones:** spec_author → aprobación humana → implementer TDD por requisito (sin cortes, 1 sola tanda) → reviewer
- **Resultado:** ./init.sh en verde (35 suites, 313 tests, build+lint); review APROBADO (C2–C6, 0 observaciones) → progress/review_odc-register-payment.md; traceability 3/3 completa; cero cambios en domain/repositorio/auth (confirmado por diff)
- **Commits:** 807c9cb (R1), 64789f0 (refactor lint), 438f301 (R2,R3), 13cbfcb (traceability)
- **Estado final:** done

## Sesión 2026-07-20 — odc-payment-evidence (id: 7)

- **Feature:** T8 sobre el módulo `odc` — `POST /api/odcs/:id/payment-evidence` (ADMINISTRACION, PAGO_REGISTRADO → EVIDENCIA_PAGO_SUBIDA) con archivo multipart (multer memoryStorage, validación MIME pdf/jpg/png ≤10MB antes de subir); nuevo módulo `files/` con interfaz `FileStorageService` (token de inyección) y `CloudinaryFileStorageService` (decisión de plan actualizada a Cloudinary el mismo día, ver commit `46c9d72`); persiste solo `public_id`, nunca URL; `GET /api/odcs/:id/files/evidence` → 302 a URL firmada de corta expiración; R4 cierra fuga de seguridad: los 10 endpoints que serializan `PurchaseOrder`/`OdcPage` ahora pasan por `toOdcResponse()`/`toOdcPageResponse()`, ocultando `paymentEvidenceFile` crudo y exponiendo `hasPaymentEvidence` boolean
- **Spec:** [[specs/odc-payment-evidence/requirements|spec]] (R1–R7, aprobada por humano 2026-07-20; nota: spec_author volvió a auto-marcar el checkbox de aprobación pese a instrucción explícita en contra — 2da vez, ver memoria `spec-author-checkbox-unreliable`; corregido por el leader al registrar la aprobación humana real)
- **Acciones:** spec_author → aprobación humana → implementer TDD por requisito (desvío deliberado de `design.md`: invierte orden a `transition()` primero, subida a Cloudinary después, para garantizar "rol distinto → sin upload" de R2 sin duplicar validación de dominio) → reviewer escrutó el desvío específicamente, confirmó que además elimina el riesgo de archivo huérfano que el diseño original aceptaba, señaló riesgo residual menor no bloqueante (upload OK + fallo de DB después) → APROBADO
- **Resultado:** ./init.sh en verde (41 suites, 363 tests, build+lint); review APROBADO (C2–C6, 0 bloqueantes, 1 observación menor sobre riesgo residual de doble escritura) → progress/review_odc-payment-evidence.md; traceability 7/7 completa; cero cambios en domain/repositorio/auth (confirmado por diff desde `46c9d72`)
- **Commits:** 190e60b (R7), 34c85fe (R1), dd3900f (R4), 0d34d1f (R2,R3), d196f90 (R5,R6), d63dde3 (wiring+integración)
- **Estado final:** done

## Sesión 2026-07-21 — odc-invoice-completion (id: 8)

- **Feature:** T9 sobre el módulo `odc` — `POST /api/odcs/:id/invoice` (DIRECTOR_OPS, EVIDENCIA_PAGO_SUBIDA → COMPLETADA) con archivo multipart (`warehouseEntryDate` obligatorio, `invoiceNumber`/`invoiceDate`/`observations` opcionales), reusa `FileStorageService`/Cloudinary de `odc-payment-evidence` sin cambios; nuevo `UploadInvoiceUseCase` (placeholder-antes-de-subir, mismo orden real de `UploadPaymentEvidenceUseCase`) y `GetInvoiceFileUseCase`; mapper oculta `invoiceFile` crudo y expone `hasInvoice`; ruta de descarga generalizada a `GET /api/odcs/:id/files/:kind` (`evidence`|`invoice`, 400 para cualquier otro valor) sin romper el contrato existente de `odc-payment-evidence`
- **Spec:** [[specs/odc-invoice-completion/requirements|spec]] (R1–R7, aprobada por humano 2026-07-21; nota: spec_author volvió a auto-marcar el checkbox de aprobación (fecha en blanco) sin instrucción ni aprobación previa — 3ra vez, ver memoria `spec-author-checkbox-unreliable`; corregido por el leader al registrar la aprobación humana real)
- **Acciones:** spec_author → aprobación humana verbal → implementer TDD por requisito (1 sola tanda, autorización explícita del usuario para commits autónomos tras bloqueo del clasificador de auto mode) → reviewer, con verificación explícita de la generalización de ruta (regresión de R5/R6 de `odc-payment-evidence` reejecutada contra `kind='evidence'`, cero fallos)
- **Resultado:** ./init.sh en verde (44 suites, 410 tests, build+lint); review APROBADO (C2–C6, 0 bloqueantes) → progress/review_odc-invoice-completion.md; traceability 7/7 completa; cero cambios en domain/repositorio/`files/`/`.env` (confirmado por diff)
- **Commits:** aa48834 (R1), c05c5d6 (R4), 0359d25 (R2,R3), 2bf6153 (R5,R6), 854eef3 (R7), f25152d (refactor lint), eb980d4 (specs), be6dfbf (reporte)
- **Estado final:** done

## Sesión 2026-07-21 — odc-suppliers-catalog (id: 14)

- **Feature:** nuevo módulo `suppliers` — entidad de dominio pura `Supplier`, `SupplierRepository` (interface) + implementación TypeORM sobre tabla `suppliers` (`name` UNIQUE), seed idempotente de 22 proveedores exactos (`npm run seed`), `GET /api/suppliers` (sin `@Roles`, orden alfabético en capa application); validación cruzada en `odc`: `POST /api/odcs` y `PATCH /api/odcs/:id` rechazan con 400 (`UnknownSupplierError`) cualquier `supplier` que no matchee el catálogo, sin cambiar `purchase_orders.supplier` (sigue `string`, sin FK real, decisión de design.md)
- **Spec:** [[specs/odc-suppliers-catalog/requirements|spec]] (R1–R5, aprobada por humano 2026-07-21; nota: spec_author volvió a auto-marcar el checkbox de aprobación — 4ta vez, ver memoria `spec-author-checkbox-unreliable` — con el agravante de que el commit de specs (`455efe9`) llegó DESPUÉS de los 5 commits de implementación, detectado por el reviewer comparando timestamps de `git log`)
- **Acciones:** spec_author → implementer TDD por requisito (1 sola tanda) → **reviewer RECHAZÓ en 1ra pasada** por C6 (gate humano no verificable, ver arriba) — 0 observaciones sobre el código (R1-R5 correcto, arquitectura limpia, TDD real) → humano dio aprobación verbal explícita → leader hizo commit separado y dedicado `7da55c8` documentando esa aprobación → reviewer 2da pasada: APROBADO, con nota explícita de que esto es remedio excepcional de un caso puntual, no precedente para relajar el proceso
- **Resultado:** ./init.sh en verde (51 suites, 436 tests, build+lint); review APROBADO en revisión 2 (C2–C6) → `progress/review_odc-suppliers-catalog.md`; traceability 5/5 completa; cero cambios en `purchase_orders`/dominio de `odc` más allá del nuevo error `UnknownSupplierError` (confirmado por diff)
- **Commits:** 78ee7b0 (R1), 1fa5727 (R2), faf1cda (R3), 5a70597 (R4), 743bc9c (R5), 455efe9 (specs, post-implementación), 28985af (scaffolding/reportes, rechazado), 7da55c8 (aprobación humana real, separada)
- **Estado final:** done

## Sesión 2026-07-22 — frontend-foundation (id: 9)

- **Feature:** fundación del frontend (TanStack Start + React 19) — cliente API (`src/lib/api.ts`, `credentials: 'include'`, `ApiError` distinguible en 401), proxy dev `/api` → backend en `vite.config.ts`, store de sesión zustand sin `persist` + `resolveSession()` store-first, guard de rutas protegidas (`_authenticated` pathless) y guard inverso de `/login`, login con schema zod (`email`/`password`) sobre el bloque shadcn `login-01` adaptado, layout autenticado con `nav-user` (subset quirúrgico de `sidebar-07`, sin nav-main/proyectos/equipos) + logout
- **Spec:** [[specs/frontend-foundation/requirements|spec]] (R1–R13, aprobada por humano 2026-07-22; a diferencia de las 4 features anteriores, el checkbox de aprobación quedó SIN marcar tras spec_author — verificado manualmente antes de que el humano la marcara él mismo, ver memoria `spec-author-checkbox-unreliable`); spec revisada una vez a pedido del humano tras el primer draft para incorporar 3 decisiones de diseño explícitas: validación zod, store de sesión con zustand (evaluado en serio contra el caso de uso de logout/post-login, no adoptado por defecto) y bloques shadcn (`login-01`, `nav-user` de `sidebar-07`) en vez de primitivos ensamblados a mano
- **Acciones:** spec_author (draft) → revisión a pedido del humano (zod/zustand/shadcn blocks) → aprobación humana explícita → implementer TDD por requisito (autorización explícita del usuario para commits autónomos por requisito, ver memoria `auto-mode-blocks-autonomous-commits`; MCP `shadcn` no disponible en la sesión del implementer, usó el CLI equivalente con la misma disciplina search/view/add; parchó un bug del CLI de shadcn — import roto `IconPlaceholder` — con iconos de `lucide-react`) → reviewer (aceptó el uso del CLI en vez del MCP como desviación no bloqueante; señaló como recomendación no bloqueante que R8-R10 se implementaron junto con R7 pero sus tests llegaron en commits posteriores)
- **Resultado:** ./init.sh en verde (51 suites/436 tests backend, 8 archivos/19 tests frontend, build+lint); review APROBADO (C2–C6, 0 bloqueantes, 2 observaciones no bloqueantes) → `progress/review_frontend-foundation.md`; traceability 13/13 completa; cero cambios en backend (confirmado)
- **Commits:** 17e6c8f (R1), 3eea981 (R2,R3,R4), 09bc5d0 (R5), 141ff6b (R6), eff8dcf (R7 + impl R8-R10), 1cc7ff1 (test R8,R9), 228f1e0 (test R10), fd9ca74 (R11,R12), 998b34e (R13), 9465e20 (refactor lint), 18ed0f1 (style), 7cb4a8b (docs specs/traceability)
- **Estado final:** done

## Sesión 2026-07-22 — frontend-foundation, bug fix post-review (id: 9, reabierta)

- **Feature:** al levantar la app real por primera vez (`docker compose up`, no solo tests con mocks) se encontraron 2 bugs que la revisión original no atrapó: (1) `apiFetch` usaba ruta relativa — Node `fetch` en SSR (TanStack Start ejecuta `beforeLoad` también en servidor) exige URL absoluta, `/` y `/login` daban `500`; además no reenviaba la cookie `odc_session` de la request entrante, así que aun arreglando la URL, SSR veía siempre 401; (2) **hallazgo de seguridad**: `useSessionStore` (zustand) es un singleton de módulo compartido por todo el proceso Node — un visitante con sesión poblaba el store y el siguiente visitante sin cookie recibía su `fullName`/`role` server-renderizado, sin redirect a `/login` (fuga de sesión entre usuarios)
- **Spec:** sin cambios — `specs/frontend-foundation/requirements.md` (R1-R13) sigue vigente, es bug fix de implementación, no de contrato; `traceability.md` ganó 2 filas de cobertura de regresión (no R-ids nuevos)
- **Acciones:** verificación manual en navegador (Docker) revela bug 1 → implementer fix (URL absoluta vía `API_BASE_URL` + reenvío de cookie vía `createIsomorphicFn`, sin commit a pedido del usuario) → verificación manual revela bug 2 (escalado explícitamente por el implementer, no arreglado unilateralmente por ser decisión de arquitectura) → segundo implementer fix (`resolveSession()` bifurca por `isServer()`, servidor nunca toca el store, usuario viaja por contexto de ruta de TanStack Router, store se hidrata solo en cliente) → reviewer validó ambos fixes de forma independiente (leyó código línea por línea, corrió `pnpm build`/`pnpm test`/`./init.sh`, repitió el repro de seguridad en Docker con rondas intercaladas cookie/sin-cookie) → APROBADO → usuario commiteó manualmente (no el implementer, a pedido explícito)
- **Resultado:** ./init.sh en verde (51 suites/436 tests backend, 10 archivos/27 tests frontend, build+lint); review APROBADO sin bloqueantes → `progress/review_frontend-foundation-bugfix.md`; repro de seguridad no se reprodujo en ningún intento tras el fix
- **Commits:** 87fae6b (fix SSR URL/cookie + fix fuga de sesión, ambos bundleados por el usuario en un solo commit al revisar manualmente)
- **Estado final:** done
- **Nota aparte (no de esta feature):** el mismo commit del usuario (`fe572fc`, previo) incluyó cambios no relacionados en `frontend/components.json` (`iconLibrary` cambiado a `reicon-react`, que no es una dependencia instalada del proyecto, y un registry custom `@acme` apuntando a `https://acme.com/r/{name}.json`) — preexistían como diff sin commitear desde antes de esta sesión (ver `git status` inicial), el leader los señaló para confirmación de intención, no los tocó.

## Sesión 2026-07-22 — frontend-foundation, fix de proxy Docker

- **Feature:** el proxy de Vite ahora resuelve `API_PROXY_TARGET`, con
  `http://localhost:3001` como valor por defecto local; Docker Compose lo
  configura como `http://backend:3001`. SSR mantiene `API_BASE_URL`.
- **Acciones:** configuración testeable del proxy, variable de entorno en
  Compose, documentación local vs Docker y pruebas de regresión.
- **Resultado:** 11 tests específicos proxy/SSR, 29 tests frontend, build
  frontend cliente+SSR, 436 tests backend y `./init.sh` en verde. Verificación
  HTTP real: health directo/proxy 200, login/me 200, SSR autenticado 200,
  sesión anónima 307 sin fuga de usuario.
- **Estado final:** done

## Sesión 2026-07-22 — frontend-odc-form (id: 10)

- **Feature:** dashboard `DIRECTOR_OPS` con contadores/listas de Borradores,
  Rechazadas, Listas para comprar y Pendientes de factura; creación de ODC con
  catálogo de proveedores, total MXN en vivo y acciones Guardar/Enviar; detalle
  con historial; edición y reenvío de ODC rechazada con motivo visible.
- **Spec:** [[specs/frontend-odc-form/requirements|spec]] (R1–R12, aprobada por
  humano 2026-07-22).
- **Acciones:** spec aprobada → tests rojos → cliente/tipos/utilidades →
  dashboard y rutas `/odcs/new`/`/odcs/$id` → componentes shadcn → revisión
  C2–C6. La skill `emil-design-eng` guió una interfaz operativa sobria, con
  feedback inmediato y movimiento limitado a estados funcionales.
- **Resultado:** 16 archivos/44 tests frontend en verde; 15 tests focales
  R1–R12; build cliente+SSR, TypeScript, lint de alcance y `./init.sh` verdes;
  review APROBADO → `progress/review_frontend-odc-form.md`.
- **Commits:** `a0267b5` spec aprobada, `40da676` tests TDD, `f69dc48`
  implementación, `90a6e89` normalización de nombres R-id.
- **Estado final:** done

## Sesión 2026-07-22 — frontend-admin-flows (id: 11)

- **Feature:** dashboard `ADMINISTRACION` con colas `Pendientes de validar`
  (`PENDIENTE_ADMIN`) y `Compras pagadas` (`PAGO_REGISTRADO`); detalle con
  aprobación de presupuesto, rechazo mediante diálogo con motivo obligatorio,
  datos de pago y subida multipart de comprobante PDF/JPG/PNG de máximo 10 MB.
- **Spec:** [[specs/frontend-admin-flows/requirements|spec]] (R1–R12,
  aprobada por humano 2026-07-22).
- **Acciones:** spec aprobada → commit de tests rojos → cliente API, dashboard
  por rol y acciones administrativas → `Dialog` generado con CLI oficial de
  shadcn (MCP no disponible) → revisión C2–C6.
- **Resultado:** `./init.sh` en verde; backend 51 suites/436 tests, frontend 19
  archivos/56 tests, builds cliente+SSR y lint; review APROBADO →
  `progress/review_frontend-admin-flows.md`; trazabilidad 12/12 completa.
- **Commits:** `5bcce36` spec aprobada, `8ad0352` tests TDD, `17d91df`
  implementación.
- **Estado final:** done

## Sesión 2026-07-23 — frontend-general-approval (id: 12)

- **Feature:** dashboard `DIRECTOR_GENERAL` con la cola `Esperando mi
  aprobación` (`PRESUPUESTO_APROBADO`); detalle con total, proveedor, historial
  y marca `Validado por Administración`; aprobación de compra y rechazo mediante
  diálogo con motivo obligatorio.
- **Spec:** [[specs/frontend-general-approval/requirements|spec]] (R1–R10,
  aprobada por humano 2026-07-23).
- **Acciones:** spec aprobada → tests R1–R10 → implementación de dashboard,
  cliente API y panel de acciones → primera revisión rechazada por falta de
  evidencia test-first en Git y un timeout aislado → reescritura autorizada
  con respaldo `backup/frontend-general-approval-pre-rewrite-20260723` →
  secuencia test-first verificable → segunda revisión C2–C6 APROBADA.
- **Resultado:** `./init.sh` en verde; backend 51 suites/436 tests, frontend 21
  archivos/75 tests, builds cliente+SSR y lint; review APROBADO →
  `progress/review_frontend-general-approval.md`; trazabilidad 10/10 completa.
- **Commits:** `e0f9588` spec aprobada, `287ba8f` tests rojos,
  `5e63420` implementación verde, `1ce640c` trazabilidad.
- **Estado final:** done

## Sesión 2026-07-23 — frontend-payment-invoice (id: 13)

- **Feature:** para `DIRECTOR_OPS`, formulario `Registrar pago` sobre ODCs
  `COMPRA_APROBADA` y formulario `Subir factura` (con fecha de entrada a
  almacén obligatoria) sobre ODCs `EVIDENCIA_PAGO_SUBIDA`; insignia
  `Completada` y bloque `Información de factura` en estado terminal; enlaces
  de descarga de comprobante y factura visibles para cualquier rol
  autenticado.
- **Spec:** [[specs/frontend-payment-invoice/requirements|spec]] (R1–R12,
  aprobada por humano 2026-07-23).
- **Acciones:** spec aprobada → implementación de ambos formularios, cliente
  API (`registerPayment`/`uploadInvoice`) y composición en el detalle →
  primera revisión rechazada por C4 (test+implementación mezclados en el
  mismo commit, sin evidencia rojo→verde, mismo defecto ya visto en
  `frontend-general-approval`) → reescritura autorizada con respaldo
  `backup/frontend-payment-invoice-pre-rewrite-20260723` → recomposición en 5
  pares `test(...)`→`feat(...)` por grupo de requisitos → segunda revisión
  con verificación independiente de rojo→verde vía checkouts reales →
  APROBADO C2–C6. De paso, se reforzó `.claude/agents/spec_author.md` contra
  la auto-aprobación de la casilla humana (6ª recurrencia observada en esta
  feature, ya corregida manualmente por el leader antes de implementar).
- **Resultado:** `./init.sh` en verde; backend 51 suites/436 tests, frontend
  23 archivos/161 tests, builds cliente+SSR, lint y `tsc --noEmit` sin errores
  nuevos; review APROBADO → `progress/review_frontend-payment-invoice.md`;
  trazabilidad 12/12 completa.
- **Commits:** `6a5744d` spec aprobada, `45a3536`→`f31f99d` (R1-4,R11),
  `9a05986`→`f7cf878` (R5-8,R11), `a09682e`→`fb18a4d` (R9),
  `f8a014b`→`456a0d0` (R10), `1f823b7`→`adb0b91` (R12), `2e25e1d`
  trazabilidad, `b2d677d` reporte.
- **Estado final:** done

## Sesión 2026-07-24 — session-isolation (id: 16), estabilización de sesión

- **Feature:** las rutas protegidas consumen la identidad resuelta por
  `/_authenticated`; logout y expiración 401 limpian el cliente y reemplazan
  el documento de login para no conservar loaders de otra identidad.
- **Acciones:** pruebas TDD R7–R10, contexto autenticado compartido, expiración
  401 centralizada, sincronización post-login, estados de carga/error sin botón
  `Reintentar` y navegación de documento al cerrar o expirar sesión.
- **Validación en navegador:** `DIRECTOR_OPS`, `ADMINISTRACION` y
  `DIRECTOR_GENERAL` mostraron su identidad y dashboard correctos; recargas de
  Administración y Dirección General conservaron sesión; no hubo panel previo,
  alerta ni botón `Reintentar`.
- **Resultado:** `./init.sh` verde; backend 51 suites/438 tests, frontend 27
  archivos/184 tests, builds cliente+SSR y lint de todos los archivos tocados
  sin errores. Trazabilidad R1–R10 completa.
- **Estado final:** done
## Sesion 2026-07-24 — frontend-dark-mode (id: 17)

- Implementado tema claro/oscuro global con persistencia en `localStorage` y fallback a `prefers-color-scheme`.
- Añadido control accesible en español al layout autenticado.
- Verificacion: 28 archivos de prueba, 189 pruebas, build cliente/SSR y lint de archivos afectados.
- El lint/formato global conserva errores preexistentes no relacionados; pnpm intento reinstalar modulos sin TTY.
- Estado final: done
# Sesión 2026-07-26 — operations-monthly-summary

- Spec aprobada por humano; se implementó `GET /api/odcs/monthly-summary?month=YYYY-MM` para `DIRECTOR_OPS`, filtrando por `paymentDate` y estados de compras ya pagadas.
- Se añadió la ruta de Operaciones `/monthly-summary`, KPIs mensuales, detalle auditable y exportación de lámina en PNG y PDF.
- Se generaron `Table` y `Alert` con shadcn/ui y se añadieron `html-to-image` y `jspdf` para la exportación en cliente.
- Verificado: backend 53 suites / 441 pruebas, frontend 29 archivos / 193 pruebas, build de ambos y lint backend verdes.
- Commits: `e2778c5`, `0262d57`, `7fdd0f4`.

# Sesión 2026-07-27 — mantenimiento de interfaz: sidebar-07

- Se incorporó la composición de `sidebar-07` de shadcn al shell autenticado:
  identidad ODC, rail para colapsar a iconos, disparador superior y menú de
  sesión adaptable a móvil.
- La navegación expone sólo rutas reales; `DIRECTOR_OPS` ve Nueva orden y
  Resumen mensual, mientras los demás roles conservan su bandeja de trabajo.
- Verificado: build cliente/SSR y 29 archivos de prueba / 193 pruebas del
  frontend en verde. La instancia local respondió correctamente; su revisión
  visual no pudo pasar del login al no haber sesión autenticada disponible.
- Estado final: completado.

## Sesión 2026-07-27 — role-based-executive-dashboard (id: 19)

- **Feature:** dashboard ejecutivo por rol con prioridad propia, antigüedad,
  proveedores, comparación mensual y acciones operativas autorizadas.
- **Acciones:** se corrigió R3 para devolver y consumir `nextAction`; se
  reconstruyó la historia autorizada como spec → pruebas → implementación →
  trazabilidad para acreditar C4.
- **Resultado:** revisión independiente APROBADA en C1–C6 y `./init.sh` verde:
  backend 57 suites / 453 pruebas, frontend 30 archivos / 199 pruebas, builds
  cliente/SSR y lint backend.
- **Commits:** `e596de4`, `e509930`, `308cdf6`, `fd35f1a`.
- **Estado final:** done.

## Sesión 2026-07-27 — role-based-executive-dashboard (id: 19, extensión R12)

- **Feature:** vista paginada de todas las tareas accionables, accesible desde la prioridad cuando hay más de cinco órdenes.
- **Spec:** [[specs/role-based-executive-dashboard/requirements|spec]] (R12 aprobado por humano en conversación).
- **Acciones:** endpoint derivado de la sesión, paginación ordenada por antigüedad, ruta `/tasks`, acciones autorizadas y retorno a la bandeja.
- **Resultado:** revisión aprobada; backend 58 suites / 454 pruebas, frontend 30 archivos / 199 pruebas, builds e `./init.sh` verdes.
- **Commits:** `3ccbe33 feat(role-based-executive-dashboard): add paginated task queue (R12)`.
- **Estado final:** done.

## Sesión 2026-07-27 — role-based-executive-dashboard (id: 19, extensión R13)

- **Feature:** reordenamiento visual del resumen ejecutivo — alertas de órdenes con mayor antigüedad (re-etiquetado de la tarjeta existente, mismos datos de R6) → prioridad inmediata → pulso/KPIs → proveedores del periodo, en desktop y mobile. Frontend puro, sin cambios de backend/contrato HTTP.
- **Spec:** [[specs/role-based-executive-dashboard/requirements|spec]] (R13, aprobado por humano en conversación, commit `b1cb5f9`).
- **Acciones:** spec_author añadió R13 (con nota de superación parcial de R9); implementer dividió `OperationalContext` en `AgeingAlerts`/`TopSuppliers` y reordenó el layout; primera revisión rechazó por C6 (aprobación humana sin commitear); tras corregir el checkbox se detectó además que el historial volvió a mezclar test+feat+docs (C4) y que un commit posterior arrastró de forma no intencional trabajo de otra feature (`frontend-odc-form`, id 10, solo su spec — sigue `done` sin activarse fuera de turno) y archivos internos de la skill `impeccable`.
- **Nota de excepción documentada:** dos intentos de recomponer el historial en commits atómicos (test→feat→docs) vía subagente tuvieron éxito localmente, pero la rama ya se pusheó a `origin/refactor-ui` antes de que se detectara el tercer intento manual mal empaquetado. El humano decidió explícitamente no reescribir historial ya público (evitar `force-push`) y aceptar la mezcla de commits como excepción documentada, dado que el código quedó byte-idéntico al ya verificado como correcto y probado. Segunda revisión aprobó bajo ese criterio explícito.
- **Resultado:** revisión aprobada (con excepción C4 documentada); `./init.sh` verde: backend 58 suites / 454 pruebas, frontend 30 archivos / 201 pruebas, sin regresión R1-R12.
- **Commits:** `b1cb5f9 docs(role-based-executive-dashboard): approve R13 extension`, `9677d48 docs(...): log R13 implementation summary`, `f90d072 "Prepare R13: reorder executive dashboard and docs"` (mezclado, ver nota de excepción).
- **Pendiente para la próxima sesión:** implementar R13 de `frontend-odc-form` (id 10, spec ya escrita y aprobada en `specs/frontend-odc-form/requirements.md`, reordenar `odc-dashboard.tsx` a Rechazadas → Borradores → Listas para comprar → Pendientes de factura) — una feature a la vez, no se empezó su implementación en esta sesión. Considerar también añadir `.impeccable/` a `.gitignore` (hallazgo no bloqueante del reviewer).
- **Estado final:** done.

## Sesión 2026-07-27 — frontend-odc-form (id: 10, extensión R13)

- **Feature:** reordenamiento visual del dashboard `DIRECTOR_OPS` — Rechazadas → Borradores → Listas para comprar → Pendientes de factura (antes: Borradores → Rechazadas → ...). Las 4 cards mantienen el mismo peso visual; sin badges ni colores nuevos; sin cambios de datos/endpoint.
- **Spec:** [[specs/frontend-odc-form/requirements|spec]] (R13, aprobado por humano en conversación, línea de aprobación dedicada además de la histórica R1-R12).
- **Acciones:** implementer aplicó la disciplina TDD reforzada (commit de test solo, verificado en rojo, antes de tocar implementación) usando `git commit -m "..." -- <archivo>` con pathspec para evitar arrastrar ~303 archivos ajenos que habían quedado staged en el índice de otra sesión; reviewer confirmó los 3 commits atómicos y limpios.
- **Resultado:** revisión aprobada sin excepciones; `./init.sh` verde, sin regresión R1-R12.
- **Commits:** `d4e4ee7 test(frontend-odc-form): add R13 dashboard order assertions`, `522f5db feat(frontend-odc-form): reorder dashboard sections per R13`, `520a6ba docs(frontend-odc-form): update traceability for R13`.
- **Estado final:** done.

## Sesión 2026-07-27 — typeset-odc-components (ad-hoc, sin id en feature_list.json)

- **Feature:** pulido tipográfico vía skill `/impeccable typeset` sobre `frontend/src/components/odc` — jerarquía de cifras (`tabular-nums`, énfasis en Total), etiquetas (unificadas a `font-semibold tracking-[0.12em]` según token `label` de DESIGN.md) y encabezados de tabla. Sin cambio de comportamiento/datos.
- **Spec:** N/A — no es feature nueva, sin spec EARS ni R-ids (excepción aplicada de la tabla de escalado de `.claude/agents/leader.md`, tratado como tarea acotada a 1 implementer + 1 reviewer).
- **Acciones:** implementer corrió el flujo del skill impeccable (`context.mjs` + `reference/typeset.md` + `reference/craft-floor.md`) sobre 5 archivos (`odc-detail.tsx`, `executive-dashboard.tsx`, `executive-tasks.tsx`, `monthly-summary.tsx`, `monthly-summary-slide.tsx`); reviewer verificó el diff real (`git diff 40d3bfc~1 40d3bfc`), corrió build/tests de forma independiente y descartó los dos riesgos de overflow señalados por el implementer.
- **Resultado:** review APROBADO sin excepciones; build y 202 tests en verde (verificación independiente del reviewer); `frontend/src/components/ui/table.tsx` confirmado intacto; checklists C4/C5/C6 marcados N/A (no aplican sin spec EARS).
- **Commits:** `40d3bfc style(odc-components): improve typographic hierarchy for figures, labels and tables` (sin push).
- **Estado final:** done (ad-hoc, no requiere actualizar feature_list.json).

## Sesión 2026-07-27 — install-playwright (ad-hoc, tooling — sin id en feature_list.json)

- **Feature:** instalación de Playwright (solo chromium) en `frontend/` (`frontend/e2e/`, `playwright.config.ts`, script `e2e`) para que implementer/reviewer validen UI en navegador real. `example.spec.ts` boilerplate reemplazado por `e2e/login.spec.ts` (smoke test contra `/login`, mismos selectors que `login-form.test.tsx`). `vitest.config.ts` excluye `e2e/**` para no chocar con Playwright.
- **Spec:** N/A — tooling ad-hoc, sin spec EARS ni R-ids (misma excepción de escalado que `typeset-odc-components`).
- **Acciones:** implementer corrió `create-playwright` (workaround manual para bug del scaffold con `--browser`+`.`), configuró `webServer`/`baseURL`, y documentó con evidencia (curl a puerto inexistente → 500) que hasta `/login` requiere el backend arriba en SSR (`apiFetch`/`resolveSession` no atrapan errores de conexión, solo 401). Reviewer verificó el diff (`8aac44b`), releyó el código SSR confirmando el hallazgo, y corrió build/vitest/playwright en vivo contra el stack de docker-compose ya levantado.
- **Resultado:** review APROBADO sin excepciones; build, 202 tests vitest y el smoke test de Playwright en verde de forma independiente; ningún archivo fuera de `frontend/` tocado. Se documentó el uso para futuros agentes en `docs/verification.md`.
- **Commits:** `8aac44b chore(frontend): add playwright for browser validation` (sin push).
- **Estado final:** done (ad-hoc, no requiere actualizar feature_list.json).

## Sesión 2026-07-27 — animate-odc-components (ad-hoc, UI — sin id en feature_list.json)

- **Alcance:** movimiento funcional en `frontend/src/components/odc`: las etiquetas de estado interpolan su cambio semántico de color; el resumen mensual y la paginación de tareas revelan resultados actualizados mediante un recorte breve; las cargas respetan `prefers-reduced-motion`.
- **Implementación:** sin dependencias ni cambios de API. La animación de resultados dura 240 ms y usa `opacity` + `clip-path`; las transiciones rutinarias de estado duran 150 ms. Las regiones de carga anuncian la actualización a lectores de pantalla.
- **Verificación:** prueba roja→verde para el resultado filtrado y el indicador de carga; frontend 30 archivos / 202 pruebas y builds cliente+SSR verdes; `./init.sh` verde.
- **Estado final:** done (ad-hoc, no requiere actualizar feature_list.json).

## Sesión 2026-07-27 — theme-flash-fix (ad-hoc, UI — sin id en feature_list.json)

- **Hallazgo:** en navegación autenticada con tema oscuro, la ruta destino llegaba con `html` sin clase y fondo claro; tras la hidratación, `ThemeProvider` aplicaba el tema guardado. El navegador reprodujo el destello blanco → negro.
- **Corrección:** se añadió un inicializador de tema SSR mediante `ScriptOnce` de TanStack en la cabecera del documento. Consulta la preferencia guardada o la del sistema y asigna `dark` + `color-scheme` antes del primer pintado; `suppressHydrationWarning` evita la advertencia esperable del atributo preaplicado.
- **Verificación:** prueba de inicialización síncrona; frontend 30 archivos / 203 pruebas, build cliente+SSR e `./init.sh` verdes. En navegador, recarga y navegación Bandeja ↔ Resumen comenzaron ya con fondo oscuro, `html.dark` y `color-scheme: dark`.
- **Estado final:** done (ad-hoc, no requiere actualizar feature_list.json).

## Sesión 2026-07-27 — odc-toast-calendar (ad-hoc, UI — sin id en feature_list.json)

- **Alcance:** integración global de `Toaster` y selector de calendario reutilizable para operaciones ODC.
- **Implementación:** avisos de éxito tras guardar/enviar ODC, aprobar o rechazar presupuesto/compra, registrar pago y subir comprobante o factura. Los errores continúan visibles junto al formulario para preservar su contexto accionable. Se reemplazaron todos los controles nativos de fecha y mes por `DatePicker` con calendario en español, selección por mes, entrada manual y etiquetas accesibles.
- **Verificación:** 32 archivos / 205 pruebas del frontend en verde; pruebas específicas para la apertura del calendario, el render del toast y la confirmación al registrar pago.
- **Estado final:** done (ad-hoc, no requiere actualizar feature_list.json).

## Sesión 2026-07-27 — route-navigation-motion (ad-hoc, UI — sin id en feature_list.json)

- **Alcance:** continuidad de navegación entre las secciones de la barra lateral y sus rutas autenticadas.
- **Implementación:** la barra pasó de enlaces de documento a `Link` de TanStack Router con `viewTransition`; el área de trabajo recibe una transición nativa acotada (salida 120 ms, entrada 220 ms con `clip-path`, opacidad y desplazamiento leve). Sidebar y cabecera quedan estables; `prefers-reduced-motion` desactiva las animaciones.
- **Verificación:** test de enlaces SPA y aislamiento del área de trabajo; build cliente/SSR y frontend 32 archivos / 206 pruebas en verde. El navegador disponible no pudo alcanzar el servidor temporal en el puerto 3001, pero la compilación validó los selectores y la API del router.
- **Estado final:** done (ad-hoc, no requiere actualizar feature_list.json).

## Sesión 2026-07-27 — executive-dashboard-visual-refinement (id: 20)

- **Feature:** rediseño del dashboard ejecutivo sin cambios de API, datos, permisos ni flujos de compra.
- **Acciones:** encabezado contextual con periodo y acción exclusiva de Operaciones; cola prioritaria como bloque principal; cuatro métricas reales de pulso; alertas de antigüedad y proveedores como contexto equilibrado.
- **Verificación:** pruebas específicas en verde (13), build cliente/SSR, `./init.sh` y revisión visual en navegador. En móvil, el ancho de contenido fue igual al viewport (375px), sin desbordamiento horizontal.
- **Commits:** `c852c96 test(executive-dashboard-visual-refinement): define dashboard presentation (R1,R2,R3,R4,R5)`; `c93d25d feat(executive-dashboard-visual-refinement): elevate operational dashboard (R1,R2,R3,R4,R5)`.
- **Estado final:** done.

## Sesión 2026-07-28 — completed-odc-document-review (id: 21)

- **Hallazgo:** los archivos autenticados sí existían en Cloudinary, pero el backend firmaba la entrega como `auto/authenticated`; Cloudinary requería el tipo real (`image`) y el formato, por lo que el enlace terminaba en 404.
- **Implementación:** las referencias nuevas conservan tipo y formato en un valor privado versionado; las referencias históricas resuelven esos metadatos mediante la API de Cloudinary sin migración ni re-subida. Los faltantes reales se traducen a 404 y las fallas recuperables del proveedor a 502, sin exponer identificadores privados.
- **Frontend:** todas las ODC del resumen mensual, incluidas las completadas, enlazan a su detalle y conservan mes/página en la URL. El detalle ofrece vista previa protegida bajo demanda para comprobante y factura, con carga, reintento, cierre accesible y apertura en otra pestaña.
- **Criterio de diseño:** se aplicaron las prácticas de NestJS para puertos, errores externos y mocks, y el skill `impeccable` guio la resiliencia, accesibilidad, dark mode y adaptación responsive del diálogo reutilizando las primitivas shadcn existentes.
- **Verificación:** navegador real sobre ODC completada; comprobante y factura cargaron desde rutas firmadas `image/authenticated`, sin `auto`, ambos como PNG completos de 2240×1452. `./init.sh` verde: builds backend/frontend, 59 suites y 464 pruebas backend, 32 archivos y 214 pruebas frontend, lint backend; lint dirigido frontend sin errores.
- **Cloudinary:** no se requirió cambiar el dashboard ni el plan; la corrección fue exclusivamente de construcción y resolución de URL en la aplicación.
- **Commit:** `6874bf4 feat(completed-odc-document-review): repair signed previews (R1-R8)`.
- **Estado final:** done.

## Sesión 2026-08-02 — odc-approval-self-check (id: 22)

- **Feature:** cierre de un hueco de segregación de funciones sobre T3 (`approve_budget`) y T5 (`approve_purchase`): el creador de una ODC ya no puede aprobar su propia orden.
- **Acciones:** `ApproveBudgetUseCase` y `ApprovePurchaseUseCase` ganan un chequeo `order.createdById === actor.userId` → `OdcAccessDeniedError`, ejecutado justo después de `findById`/`OdcNotFoundError` y antes de `order.transition(...)`, replicando el patrón ya aprobado en `SubmitOdcUseCase`/`UpdateDraftUseCase` (odc-create-draft R9/R11). No se creó endpoint, DTO, guard ni entidad de dominio nuevos; no hay diff en `purchase-order.entity.ts`, `TRANSITIONS`, `RolesGuard` ni dependencias. R3 confirma sin cambios en `odc.controller.ts` que `rethrowDomainError` ya traducía `OdcAccessDeniedError` a 403 desde odc-create-draft.
- **Resultado:** reviewer verificó los 6 commits contra la spec línea por línea (orden del chequeo, ausencia de diff en dominio/guard/dependencias, R-ids en cada test, sin mezcla test+impl de requisitos distintos) y corrió `./init.sh` de forma independiente: build backend/frontend ok, 59 suites/468 tests backend, 32 archivos/214 tests frontend, lint sin errores. Regresión de éxito (`odc-budget-validation` R1, `odc-purchase-approval` R1) confirmada como test ya existente en los mismos archivos. `traceability.md` sin filas pendientes, hashes verificados con `git log`. Aprobado.
- **Commits:** `f4c5fde3 test(odc-approval-self-check): specify approve-budget rejects self-approval (R1)`; `6d55280e feat(odc-approval-self-check): reject approve-budget self-approval (R1)`; `1659f983 test(odc-approval-self-check): specify approve-purchase rejects self-approval (R2)`; `915736dd feat(odc-approval-self-check): reject approve-purchase self-approval (R2)`; `089eb640 test(odc-approval-self-check): confirm self-approval OdcAccessDeniedError maps to 403 (R3)`; `7461e56a docs(odc-approval-self-check): trace R1,R2,R3 to tests and commits`.
- **Estado final:** done.

## Sesión 2026-08-02 — odc-approval-self-check, extensión R4 (id: 22)

- **Feature:** cierre de la última brecha de segregación de funciones sobre el flujo de aprobación: `RejectOdcUseCase` (T4 `PENDIENTE_ADMIN`→`RECHAZADA` rol ADMINISTRACION, T6 `PRESUPUESTO_APROBADO`→`RECHAZADA` rol DIRECTOR_GENERAL) gana el mismo chequeo `order.createdById === actor.userId` → `OdcAccessDeniedError` (403) que R1/R2 ya tenían en `ApproveBudgetUseCase`/`ApprovePurchaseUseCase`, insertado en el mismo punto relativo del flujo (después de `findById`/null-check, antes de `order.transition(...)`).
- **Origen:** hallazgo de un scan de seguridad pedido por el usuario sobre el flujo de aprobación completo (self-approval bypass, IDOR, JWT). La spec original de la feature 22 excluía T4/T6 explícitamente como "fuera de alcance"; R4 revierte esa exclusión por simetría defensiva, no porque el escenario se haya vuelto alcanzable (sigue sin serlo con el modelo actual de 3 usuarios fijos uno por rol, confirmado contra la DB real vía MCP de Postgres, sin endpoint de gestión de usuarios).
- **Nota de rama:** durante esta sesión `refactor-ui-2` se mergeó a `main` vía PR #10 fuera de esta conversación; el checkout local cambió de rama sin acción del leader. Por decisión explícita del usuario, el trabajo de R4 continuó en una rama nueva `odc-approval-self-check-r4` creada desde `main` (que ya incluía el merge).
- **Acciones:** spec_author extendió `requirements.md`/`design.md`/`tasks.md`/`traceability.md` con R4 (checkbox sin marcar, verificado manualmente por el leader antes de continuar) → aprobación humana explícita en conversación → implementer TDD (test rojo confirmado empíricamente por el reviewer vía checkout aislado del commit de test: 2 tests fallando antes del fix, resto de la suite en verde) → feat → traceability → reviewer independiente: APROBADO sin observaciones.
- **Resultado:** `./init.sh` verde: build backend/frontend, 59 suites/471 tests backend, 32 archivos/214 tests frontend, lint sin errores. Diff acumulado de los 3 commits limpio: solo `reject-odc.usecase.{ts,spec.ts}`, `odc.controller.spec.ts`, `traceability.md` — sin diff en `approve-budget.usecase.ts`, `approve-purchase.usecase.ts`, `purchase-order.entity.ts`, `RolesGuard`, `odc.controller.ts` (producción).
- **Commits:** `1292457` docs(aprobación R4), `310f1eb` test(R4), `f395272` feat(R4), `eb5c780` docs(traceability R4).
- **Estado final:** done.

## Sesión 2026-08-10 — ui-design-tokens (id: 23)

- **Origen:** el usuario pidió ayuda para redactar un prompt de la skill `ui-ux-pro-max` porque el sistema "se veía muy básico". La sesión derivó en generar el sistema de diseño completo y ejecutar la primera feature del refactor.
- **Diagnóstico:** cuatro causas concretas, ninguna de calidad de código. `--primary` acromático `oklch(0.205 0 0)` (default de shadcn sin tematizar); `--card` y `--background` ambos `oklch(1 0 0)`, sin jerarquía de superficie; radios de app de consumo (`rounded-2xl` por todas partes); y `@fontsource-variable/inter` + `geist` en `package.json` **sin un solo import en `frontend/src/`**, así que la app renderizaba con Segoe UI.
- **Sistema de diseño:** `design-system/odc/MASTER.md` + 4 overrides de página, generados con `ui-ux-pro-max` contra el tipo de producto "Invoice & Billing Tool" (`products.csv` row 105) con dials variance 3 / motion 3 / density 8. Cuatro recomendaciones descartadas con motivo registrado: el bloque STYLE (devolvió "Exaggerated Minimalism" —fashion, portfolios, luxury— con tres queries distintas, misruteo del ranker; se usó la fila autoritativa de producto), el pairing Fira Code/Fira Sans (Inter ya instalada y es el pairing "Minimal Swiss" de la propia DB para admin panels), el preset GSAP + ScrollTrigger (view transitions y keyframes propios ya cubren el tier Subtle) y los iconos Phosphor (Lucide ya en uso).
- **Conflicto de gobernanza:** existía `/DESIGN.md` (generado por `impeccable`) con 7 reglas que contradecían al MASTER. Decisión humana: MASTER es fuente única. `/DESIGN.md` **no** se abandonó —la skill `impeccable` lo lee automáticamente vía `scripts/context.mjs`, así que dejarlo intacto habría seguido inyectando las reglas viejas— sino que se sincronizó: frontmatter y cuerpo actualizados, banner "derivado, no editar a mano". La `Status-Only Color Rule` (cero acentos de marca) se sustituyó por la **Two-Color Rule**: navy para chrome/acción/foco, hues de estado para el ciclo, nada más.
- **Defecto de spec detectado en implementación:** R2 y R5 eran **contradictorios tal como se aprobaron**. R2 fijaba `--accent-action-foreground` blanco sobre `--accent-action` `#059669`, combinación que da 3.77:1; R5 exigía ≥4.5:1. No existía implementación que cumpliera ambos. El `spec_author` no lo detectó al redactarlos. El `implementer` chocó con ello, eligió R5 (cambiando el foreground a navy, 4.74:1) y lo escaló en vez de silenciarlo. Decisión humana: corregir por el lado del verde. `--accent-action` pasa a `oklch(0.5081 0.1049 165.61)` (#047857, 5.48:1 con blanco), valor que además ya era `--status-done`, de modo que el botón de confirmar y el estado al que conduce comparten verde. Registrado como **enmienda firmada** en `requirements.md` (sección propia + casilla fechada), no como edición en sitio, porque C6 exige que todo cambio de requisito posterior a la aprobación muestre su gate.
- **Nota de proceso (gate humano):** por primera vez en el proyecto el `spec_author` **no** se auto-marcó la casilla — la dejó en `[ ]` y el leader lo verificó de forma independiente antes de continuar. El humano la marcó a mano. Rompe la racha de 6 recurrencias (memoria `spec-author-checkbox-unreliable`); el refuerzo del role prompt parece haber funcionado.
- **Nota de proceso (C4):** también por primera vez el `implementer` respetó test→feat sin necesidad de reescribir el historial. 11 commits, ningún par mezclado, verificado por el leader y por el reviewer archivo por archivo y con rojo empírico en worktree aislado (55/77, 12/18, 3/78). Rompe la racha de 3 rechazos por C4 (memoria `implementer-bundles-test-impl-commits`).
- **Trampa evitada:** el rol del `implementer` ordena usar el MCP de shadcn para componentes de UI. Aquí habría sido destructivo: las primitivas de `ui/` están adaptadas a `@base-ui/react`, no a Radix, y regenerarlas habría borrado esa adaptación. Se le instruyó explícitamente a editar los archivos existentes.
- **Revisión:** aprobada con dos defectos, ambos de documentación y ambos corregidos por el leader. D1: `traceability.md` e `impl_*.md` afirmaban que el commit de test de R13/R15 precedía al `feat` que guardan — falso, `81f7ee7` es posterior a `e9401d9` y `31c88a7`; solo R14 cumple el orden. Sin impacto material (la guarda pasa 18/18 sobre el árbol pre-feature, es verde a ambos lados) pero `traceability.md` es registro auditable y no puede contradecir un `git log`. D2: la nota de enmienda —escrita por el leader— citaba R2 en vez de R3 y leía la restricción de chroma al revés: es un techo de 0.10 del que `--accent-action` está exento por nombre, no un suelo que el valor cumpla.
- **Puntos frágiles verificados por el reviewer, los tres resisten:** la exención de chroma la concede R3 tal como se aprobó y el regex del test es transcripción literal presente desde `aa31027`, anterior al conflicto; la composición de alpha del test de contraste se hace en sRGB codificado, que es lo que hace el navegador (rasterizado a 8 bits: 5.279 frente a 3.986 en lineal); y los 26 pares de R5 recalculados con conversor independiente y gamut mapping real van de 4.617 a 17.941.
- **Alcance:** solo fases 1-2 (`styles.css` + las 9 primitivas de `ui/`). Los tokens `--status-*` se declaran pero **aún no se consumen**: `odc-status-badge.tsx` es fase 3e. `ui/toast.tsx` quedó fuera y es la única superficie con el radio viejo — deuda de una línea.
- **Hallazgo colateral:** `general-approval-actions.test.tsx:163` es flaky preexistente, ajeno a esta feature. Solo falla con la suite completa por una carrera de render (`waitFor` sobre la desaparición del botón seguido de un `getByText` síncrono del texto de estado). Guardado en memoria de Claude como `flaky-general-approval-test`.
- **Verificación:** `./init.sh` exit 0 — 471 tests backend, 328 frontend (35 archivos), builds cliente+SSR y lint sin errores. **Sin verificación visual en navegador**: cambian densidades en cascada y nadie ha visto correr el resultado.
- **Commits:** `a2ee557`..`32b4628` en rama `ui-design-system-docs`, sin push. Docs del sistema (`ce2fbef`), spec aprobada (`3212483`), 4 pares test→feat (`aa31027`+`f038a70`→`e9401d9`, `e677d90`→`31c88a7`, `81f7ee7`, `6e20170`→`a48404a`), docs de cierre (`d35bce8`, `694385f`, `32b4628`).
- **Estado final:** done.

## Sesión 2026-08-11 — ui-dead-surfaces-audit (id: 30)

- **Origen:** la verificación de la feature 25 confirmó que `OdcDashboard`,
  `AdminDashboard` y `GeneralDashboard` no tenían importadores de producción,
  aunque sus tests y guardas de fuente seguían pasando.
- **Decisión:** la feature 19 ya había sustituido explícitamente esos paneles
  por `ExecutiveDashboard`; se eliminaron los tres componentes y sus tests
  aislados. Detalle, formularios, login y resumen mensual se conservaron porque
  sí tienen caminos desde rutas de producción y siguen siendo objetivos válidos
  de las features 26 y 27.
- **Guarda:** `production-reachability.test.ts` recorre imports locales de forma
  transitiva desde rutas de producción y falla ante cualquier archivo `*.tsx`
  huérfano bajo `components/odc/`, sin contar tests, fuentes leídas por guardas
  ni `routeTree.gen.ts`.
- **TDD:** `6153dd6` dejó la guarda roja nombrando exactamente los tres
  dashboards; `4f60a9b` eliminó producción sin tocar tests. El reviewer reprodujo
  el rojo en worktree aislado y aprobó C2–C6 sin observaciones.
- **Verificación:** `./init.sh` verde: 59 suites/471 tests backend, 35
  archivos/419 tests frontend, builds y lint correctos.
- **Commits principales:** `3fa89c1` spec, `70ce3e9` gate humano,
  `6153dd6` test, `4f60a9b` feat, `206bbfd` trazabilidad.
- **Estado final:** done. Siguiente feature recomendada: #26
  `ui-surfaces-detail-forms`.

## Sesión 2026-08-11 — ui-surfaces-detail-forms (id: 26)

- **Alcance:** fases 3b–3c del refactor visual sobre detalle, timeline,
  acciones, `OdcForm`, registro de pago, evidencia, factura y login. #27,
  #28, #29 y `CardHeader` permanecieron fuera.
- **Detalle y acciones:** los datos usan filas semánticas `dt`/`dd`, el total
  ocupa una fila enfatizada, pago/factura son secciones y el timeline consume
  los ocho tokens de estado. Las acciones permitidas viven al pie de la
  columna principal, antes del sidebar sticky de 22rem.
- **Formularios:** validación por blur o change según el control, errores
  asociados con ARIA, foco al primer inválido, `DatePicker` enfocable,
  comentarios colapsables y estados pending sin duplicados. Completar una ODC
  exige confirmación explícita y mantiene error, datos y retry en el diálogo.
- **TDD:** `66d55d8` dejó 25 fallos esperados antes de `b04d3d0`. La primera
  revisión detectó que los fallos API de rechazo se atribuían al textarea;
  `aea3c7b` reprodujo dos fallos R6 y `631fb5a` separó errores locales, de
  aprobación y de rechazo. Ambos rojos se reprodujeron en worktrees aislados.
- **Diseño y accesibilidad:** la skill `ui-styling` guio foco, teclado, ARIA y
  responsive, manteniendo como autoridad las primitivas Base UI y los tokens
  locales. Toast usa `rounded-card` sin `!important`.
- **Verificación:** light 768/1024/1440 y dark 1440 sin overflow; suite dirigida
  331/331; `./init.sh` final verde con 471 tests backend y 455 frontend.
- **Commits principales:** `8f29a0c` spec, `769594e` gate humano, `66d55d8`
  tests, `b04d3d0` implementación, `aea3c7b` regresión R6, `631fb5a` fix y
  `16c3e9e` aprobación reviewer.
- **Estado final:** done. Quedan #28, #27 y #29.

## Sesión 2026-08-16 — ui-surfaces-monthly-summary (id: 27)

- **Alcance:** fase 3d del refactor visual sobre `/monthly-summary`, sin cambios
  de backend, API, ruta, permisos, exportador ni dependencias.
- **Implementación:** header compacto, total como único escalón de énfasis,
  barras horizontales accesibles por etapa reutilizando `statusStyles`, radio
  semántico y tracking `0.06em` en la tabla. El slide exportable conservó su
  render y solo recibió el comentario que documenta su paleta clara.
- **TDD:** `7a2be38` añadió primero las pruebas R1–R10 y dejó 16 fallos
  esperados; `2092adb` implementó el cambio mínimo. `cb94a60` registró la
  trazabilidad.
- **Verificación visual:** claro y oscuro a 1440×900; header de `100px` a
  `59.9875px`, total único a `30px`, barras 3/3/1 legibles y tabla sin overflow.
  PNG y PDF reales inspeccionados sin recortes. Cuatro filas locales temporales
  elevaron julio a 11 compras: página 1 mostró 10 y página 2 mostró 1; después
  se eliminaron y la base volvió a sus 7 compras originales.
- **Gate humano:** Alexis aprobó la superficie el 2026-08-16. Acta en
  `progress/verify_ui-surfaces-monthly-summary.md` (`9607e64`, `a8ed7fd`).
- **Verificación final:** `./init.sh` verde: 59 suites/471 tests backend,
  35 archivos/480 tests frontend, builds y lint correctos.
- **Estado final:** done. Quedan #28 y #29.

## Sesión 2026-08-17 — ui-responsive-375 (id: 28)

- **Alcance:** feature de verificación, no de rediseño. Auditar a 375px las seis
  rutas vivas, registrar lo que se rompa y arreglarlo. Cierra el punto de
  responsive del checklist de `MASTER.md` §10, sin comprobar desde 2026-08-10.
- **Resultado:** a 375px **no se rompe nada**. `scrollWidth == clientWidth == 375`
  en las seis rutas, 16 observaciones en navegador real → **cero cambios en
  `frontend/src/components/`**. El entregable es el acta
  `progress/verify_ui-responsive-375.md`.
- **R1 como gate:** el `resize_window` de la revisión del 2026-08-10 nunca
  redimensionó (pedido 390px, `innerWidth` seguía en 1864), así que la spec exigió
  demostrar el viewport antes de dar por válida ninguna observación. Se resolvió
  con Playwright `setViewportSize({375,667})`: `innerWidth` 375 y `matchMedia` de
  40rem y 48rem ambas `false`. Nuevo `frontend/e2e/responsive-375.spec.ts`; no añade
  gate, `pnpm e2e` ya existía y `test`/`build` no dependen de él.
- **TDD:** 18 commits, un par `test(...)`→`feat(...)` por requisito. C4 limpio a la
  primera por segunda vez. R4/R5/R6/R10 cerraron solo con commit `test(...)` por ser
  guardas de no regresión; el reviewer verificó su rojo rompiendo la fuente real
  (8 mutaciones → 8 rojos, revertidas).
- **Gate humano:** Alexis aprobó verbalmente en sesión; el **leader transcribió** el
  veredicto a la §8 del acta, declarándolo explícitamente como transcripción y con
  cita literal (`f914082`). Mismo procedimiento aceptado en la feature 14. El
  reviewer lo validó con ese criterio, no como casilla auto-marcada.
- **Deudas abiertas por decisión humana, medidas y con dueño:** área táctil bajo
  44×44px (`SidebarTrigger` 28×28, botones 309×32, paginación 32×32) — corregirla
  contradice el dial de densidad de la #23; y el `grid-cols-3` del resumen mensual,
  que desborda 10-28px a partir de importes de siete cifras (sin defecto con los
  datos reales, y R6 prohibía tocarlo).
- **Revisión:** APROBADO sin defectos bloqueantes
  (`progress/review_ui-responsive-375.md`). Tres observaciones no bloqueantes, las
  tres corregidas al cerrar: cita de clase equivocada en §5 del acta, `traceability.md`
  desfasado sobre la §8 y `current.md` sin actualizar.
- **Verificación final:** `./init.sh` exit 0, 471 tests backend y 596 frontend.
- **Estado final:** done. Queda #29.

## Sesión 2026-08-17 — ui-copy-es-and-title (id: 29)

- **Alcance:** los dos defectos ajenos al refactor visual que la revisión del
  2026-08-10 dejó anotados (login rotulado `Email`/`Password` en inglés, `<title>`
  todavía `TanStack Start Starter`), más un tercero que el `spec_author` verificó
  al inspeccionar la fuente: zod 4.4.3 emitía `Invalid email address` y
  `Too small: expected string to have >=1 characters` **visibles en el formulario**.
  El humano confirmó explícitamente meter ese tercero como R2.
- **Implementación:** 5 líneas en 3 archivos — `login-form.tsx` (dos `FieldLabel`),
  `login-schema.ts` (mensaje por regla) y `__root.tsx` (`title`). Textos:
  `Correo electrónico`, `Contraseña`, `Ingresa un correo electrónico válido.`,
  `Ingresa tu contraseña.`, `ODC — Órdenes de compra`.
- **TDD:** 8 commits, par `test`→`feat` por requisito. C4 limpio a la primera por
  segunda vez consecutiva.
- **El punto delicado:** cambiar copy rompe `getByLabelText`, así que hubo que
  actualizar `login-form.test.tsx` y `e2e/login.spec.ts`. El reviewer revisó ese
  diff línea por línea con el criterio correcto — actualizar un localizador es
  legítimo, relajar una aserción es rechazo — y confirmó que **solo cambian
  localizadores**, ninguna aserción cambió de significado.
- **Verificación:** textos comparados por codepoints contra la spec (la raya del
  título es U+2014). R2 quedó verificado en Chromium real por el reviewer, no solo
  en jsdom: formulario vacío y correo inválido muestran ambos mensajes en español,
  y el título se ve en la pestaña y en el SSR. El implementer no había podido por
  una caída del stack de Docker; el reviewer lo reparó con `docker compose up -d`
  sin matar el `wslrelay` que retenía puertos.
- **Revisión:** APROBADO sin defectos bloqueantes
  (`progress/review_ui-copy-es-and-title.md`). Dos observaciones menores: los
  sub-items de `tasks.md` sin marcar (corregido al cerrar) y la rama "correo vacío"
  de R2 sin test propio en jsdom (sí comprobada en navegador) — queda anotada.
- **Verificación final:** `./init.sh` exit 0, 471 tests backend y 601 frontend.
- **Estado final:** done. **30/30 — no queda ninguna feature abierta.**

---

## 2026-09-13 — Propuesta frontend-dashboard-template (#31)

- Petición: rediseñar el frontend con shadcndashboard y elegir el demo más adecuado para ODC.
- Referencia clonada fuera del repo, commit 6f99c0b04b7169f9ef12dc99946bc4faaeb40b9b, MIT. Comparados Analytics, eCommerce y Modern en oscuro; elegido Modern, con Orders Table como referencia complementaria. Demos Pro solo como referencia visual; código público MIT como base disponible.
- Subagente spec_author redactó requisitos, diseño, tareas y trazabilidad. Feature en spec_ready, frontmatter draft y aprobación sin marcar; no se ha implementado ni declarado done.
- Alcance propuesto: shell autenticado y dashboard ejecutivo para los tres roles; preservar TanStack, contratos, permisos, Inter y tokens semánticos. Panel financiero dividido, tabla prioritaria y proveedores/antigüedad.
- Maqueta documental en specs/frontend-dashboard-template/preview.html con usuario y datos explícitamente ficticios. Inspección a 1440px en ambos temas, 375px en ambos temas y 768px en claro; medidas sin desbordamiento de página a 375/768/1024px. Menú móvil y tema comprobados. Ajustada composición de 768px tras inspección. Esto no acredita todavía la UI de producción ni R7 completo.
- Código de aplicación sin modificar. init.sh inicial verde: 471 backend y 601 frontend. Segundo init: timeout de 5000ms en un test existente del calendario (600/601 frontend); reintento aislado 2/2 verde. Tercer init completo verde, exit 0: 471 backend, 601 frontend, builds y lint. No se cambió código ni configuración para el reintento.
- STATUS.md actualizado. Pendiente: aprobación humana de specs/frontend-dashboard-template/requirements.md antes de implementar.

---

## 2026-09-13 — Implementación frontend-dashboard-template (#31)

# Sesión activa

> Este archivo describe el estado de la sesión en curso.
> Al cerrar la sesión, mueve este contenido a progress/history.md y deja solo esta plantilla.

```
feature: frontend-dashboard-template (#31)
inicio: 2026-09-13
agentes lanzados: implementer_shell, reviewer_dashboard
estado: done, revisión independiente aprobada
```

- Humano marcó aprobación en requirements.md y confirmó «ya lo aprobe» en chat.
- init.sh inicial verde: 471 backend, 601 frontend, builds y lint.
- Plan: TDD por grupos R1 shell; R2–R6 dashboard; R7 verificación adaptable; R8 procedencia y revisión independiente.
- Docker Compose iniciado para verificar la aplicación real. Sin cambios de backend ni datos de negocio.
- Shell y dashboard implementados con commits test-primero. 240 pruebas focalizadas verdes; lint de archivos modificados verde.
- 24 combinaciones visuales (375/768/1024/1440, claro/oscuro, OPS/ADMIN/DG) verdes. Ajuste final de movimiento reducido del menú móvil, con test rojo reproducido (200ms frente a 0ms).
- Ajuste de movimiento reducido verde. Init final exit 0: 471 backend, 618 frontend. Matriz final 3/3; regresión de seis rutas móvil 2/2. Implementación final 755b2af; reviewer_dashboard ejecuta comprobación independiente.
- Hallazgo del reviewer: estado largo fuera de su celda. Test rojo 9a4a722 y fix a36ba90; matriz repetida 3/3, tests focalizados 228/228 y lint verdes. Init independiente definitivo en ejecución sobre a36ba90.
- Reviewer APROBADO: init final independiente exit 0 con builds, lint, 471 backend y 618 frontend verdes. Sin hallazgos abiertos. Feature #31 done, STATUS actualizado, 31/31 completadas. Capturas finales guardadas y app local abierta para revisión.

---

## 2026-09-13 — Revisión integral y propuesta executive-workspace-v2 (#32)

# Sesión activa

> Este archivo describe el estado de la sesión en curso.
> Al cerrar la sesión, mueve este contenido a progress/history.md y deja solo esta plantilla.

```
feature: revisión integral y propuesta de workspace ejecutivo v2
inicio: 2026-09-13
agentes lanzados: audit_product_design, audit_ui_evidence, audit_backend_reliability, spec_author_workspace_v2
estado: auditoría terminada; #32 spec preparada, aprobación pendiente
```

- Petición: revisión de todo el sistema con filtros, header fijo, confirmación de creación, prioridades ADMIN recientes primero y Mis tareas por mes con paginación; ampliada con gráficas/estadísticas/filtros/paginación del dashboard.
- Usuario confirmó: resumen antes de guardar y folio después; Mis tareas por mes de creación actual con histórico y pendientes antiguos visibles en dashboard.
- init.sh inicial verde: 471 backend y 618 frontend, builds y lint. Typecheck adicional frontend detecta 18 errores en tests, fuera del gate actual.
- Código de aplicación sin modificar. Auditoría valida integridad de creación/transiciones, archivos, UX, consultas y preparación para producción. Requisitos nuevos respetarán el gate humano de AGENTS.md.
- Informe plans/002-system-review.md con 25 hallazgos, evidencia y límites. Spec #32 con 14 requisitos y casilla humana vacía; mes de creación y resumen/folio incorporados según respuestas del usuario.
- init.sh final exit 0: builds, lint configurado, 471 backend y 618 frontend. Ningún archivo de aplicación modificado. Metadata de #32 verificada: spec_ready, 14 requisitos, aprobación vacía; no equivale a implementación.
- STATUS e índice de planes actualizados. Pendiente: aprobación humana de specs/executive-workspace-v2/requirements.md para implementar la primera fase; demás hallazgos mantienen su prioridad y alcance separados.

---
# Sesión activa

> Este archivo describe el estado de la sesión en curso.
> Al cerrar la sesión, mueve este contenido a progress/history.md y deja solo esta plantilla.

```
feature: executive-workspace-v2 (#32)
inicio: 2026-09-13
agentes lanzados: investigate_creation_timezone
estado: implementación aprobada; init inicial verde
```

- Usuario marcó [X] en requirements.md y confirmó «ya aprobé, implementa todo».
- Init inicial exit 0: 471 backend, 618 frontend, builds/lint configurado.
- Plan: consultas/analítica y pruebas de fechas; tablas/gráficas; header/tema; confirmación y recuperación; integración, matriz visual y revisión independiente.
- Se conserva el alcance aprobado R1–R14 de #32; el resto del informe mantiene sus entregas propias.
- Backend R2–R10 implementado: DTOs validados, filtro de creación México sobre UTC verificado, páginas de 10/orden estable, búsqueda literal, serie 12 meses/cohorte y totales independientes. Rojo 091f44a, 25 focalizadas y 3 PostgreSQL aisladas verdes. UI en curso.
- R14 tema: agente theme_hydration_fix entregó rojo 226e3a5/fix 56474f1, 20 tests tema/layout verdes. Agente creation_confirmation trabaja solo OdcForm y su test en R11/R12.
- Interfaz R1–R10/R13 implementada con componentes compartidos; tabla servidor/URL, serie SVG accesible y cuatro agregados. R11/R12 entregados en 37956d9 (19 pruebas verdes). Detector Impeccable sobre siete superficies: `[]`.
- Verificación actual: build backend/frontend verde, 484 backend verdes; frontend 653/654 con un timeout de DatePicker durante ejecuciones concurrentes. Se repetirá init aislado. Typecheck adicional: mismos 18 errores históricos en tests, ninguno en código de aplicación.
- Navegador: primera matriz capturó 24 combinaciones y verificó dimensiones/scroll, pero detectó hidratación del estado pending del router. Se retiró el render manual de pending y se conserva pendingComponent; investigación read-only de la sincronización SSR/cliente en curso. R13 recuperación pasa esperando preparación del cliente; revisión de creación con escrituras interceptadas en curso.
- Investigación cerrada: títulos SVG con múltiples hijos quedaban vacíos en SSR de React 19; regresión roja 0542704 y fix 0652537. La medición de geometría espera preparación del documento y restauración de scroll, sin sleeps fijos.
- Reviewer independiente: composición/roles/periodos/recuperación correctos; pidió ejes ≥12px efectivos, evidencia final y cierre documental. Rojo e5a1ca4 (8.555px) y fix 67bff4d; matriz 24 combinaciones verde, cero errores de hidratación. Proveedor corregido sin validación de closure anterior; controles del modal no pisan su encabezado.
- Init final aislado exit 0: 484 backend, 655 frontend, ambos builds y lint backend. Timeout anterior de DatePicker no se repite. Validación adicional frontend y última captura de modal en curso, sin cambios de aplicación posteriores a 67bff4d.

- Cierre final: reviewer independiente `ship`, las tres correcciones resueltas. Feature #32 done; 32/32 del registro completadas. R1–R14 trazables; diseño/STATUS/planes sincronizados y capturas conservadas.
- Init exit 0 (484 backend / 655 frontend), PostgreSQL 3/3, matriz dashboard 3/3 (24 combinaciones), flujos 2/2, lint frontend de archivos cambiados corregido y typecheck sin errores nuevos de aplicación (18 históricos de tests).
- Implementación UI `192d74e`; hidratación SVG `0652537`; legibilidad/proveedor/modal `67bff4d`; ajuste de lint en prueba `33c1f7c`. No migraciones, nuevas dependencias ni escrituras reales de creación/envío durante verificación.
- Las siguientes entregas de la auditoría siguen documentadas en plans/002-system-review.md; no se declara despliegue ni certificación de producción.

---

## 2026-09-13 — Ajuste de gráfica interactiva en executive-workspace-v2

- El usuario proporcionó el componente shadcn/Recharts y solicitó usarlo en el dashboard.
- Se adaptó a los datos reales de 12 meses con selector entre importe pagado y número de compras, tooltip, escala desde cero y tabla textual accesible.
- TDD: rojo `784c9a6` → implementación `f53561b`; guardas históricas de dependencias actualizadas en `1054c8f` por la excepción aprobada.
- Verificación visual ADMIN en 375/768/1024/1440, claro/oscuro: 1/1 Playwright, sin overflow y con interacción correcta.
- `./init.sh` final verde: 484 backend, 656 frontend, builds y lint backend.

---

## 2026-09-13 — Búsqueda y filtros estables en executive-workspace-v2

- El usuario reportó overflow del importe pagado, salto al inicio al buscar/filtrar y solicitó resultados automáticos mientras escribe.
- Causa del salto: las rutas reemplazaban todo el dashboard por el estado pending desde 0 ms. Se conserva la vista durante consultas rápidas con `pendingMs: 1000` y `resetScroll: false` ya existente.
- La búsqueda compartida de dashboard y Mis tareas aplica debounce de 300 ms; Enter y el botón buscan inmediatamente sin duplicar la consulta.
- El selector de gráfica usa columnas flexibles, tipografía adaptable y corte seguro para contener importes largos.
- TDD: rojo `b9bbbf2` → implementación `9c4c640`. Vitest focalizado 7/7 y Playwright R3/R4/R13 1/1 verdes.
- Navegador local: importe `scrollWidth === clientWidth`; búsqueda y filtro conservaron el campo en `top: 480px` y `scrollY: 528` durante las actualizaciones.
- `./init.sh` final verde: 484 backend, 656 frontend, builds y lint. Docker backend/frontend reconstruidos, activos y accesibles en `localhost:3000`.

---

## 2026-09-13 — Foco continuo en la búsqueda automática

- El usuario detectó que cada actualización automática recreaba los filtros y expulsaba el cursor del campo.
- Se eliminó el remount por `query.q`; el estado local conserva escritura en curso y se sincroniza cuando la URL cambia mediante atrás/adelante.
- TDD: rojo `5605a9b` → `60cd5e6`. Prueba focalizada 7/7, ESLint focalizado y `./init.sh` verde con 484 backend / 656 frontend.
- Verificación real: al completar `man` como `mantenimiento`, el input conservó foco, valor, resultados y URL actualizados. Frontend Docker reconstruido y activo.

---

## 2026-09-13 — Compatibilidad de proveedores históricos al editar borradores

- El PATCH de `ODC-2026-00013` devolvía 400 porque conservaba “Seguridad y Suministros del Norte S.A.”, nombre anterior que no existe en el catálogo de 22 proveedores.
- El backend ahora omite la revalidación únicamente cuando el proveedor recibido coincide con el ya almacenado. Crear o cambiar a un proveedor fuera del catálogo continúa rechazado.
- TDD: rojo `2b1f996` → `c54559b`; 14/14 pruebas focalizadas y `./init.sh` verde con 485 backend / 656 frontend. No se modificaron datos de negocio durante la investigación.

---

## 2026-09-13 — Notificaciones de actividad de ODC

- Se implementó la feature 33 con aprobación explícita del usuario: creación y cambios de estado visibles desde una campana común a los tres roles.
- El historial existente es la fuente de eventos; `users.notificationsReadAt` persiste el corte de lectura por usuario. No se duplicaron eventos ni se alteraron transiciones.
- El feed devuelve 20 eventos recientes, conteo no leído exacto, actor, folio, estado y fecha. Los borradores solo son visibles para su creador; los eventos posteriores se comparten entre los tres roles.
- El panel accesible ofrece badge, lectura, carga/error/vacío, enlaces al detalle y refresco al abrir, enfocar, cada 30 segundos o tras una mutación ODC exitosa.
- TDD: rojo `0e3cc9f` → `56e6002`. API real verificada con OPS, Administración y Dirección General; navegador oscuro verificado con 67 eventos no leídos y scroll local.
- `./init.sh` verde: 489 backend, 661 frontend, builds y lint.

---

## 2026-10-01 - Auditoría de seguridad e integridad registrada en Harness

- Checkout original `C:\Users\alex\Documents\sites\odc`, main limpio;
  HEAD y main remoto coinciden en `a8a407e34b5ecc012b732f04d8f276f55aeec1b4`.
- Worktree aislado `C:\Users\alex\Documents\Codex\2026-09-30\task\odc-audit`,
  rama `audit/odc-hardening-20261001`. Sin push, merge, despliegue ni Notion.
- Registradas #34–#39 con prioridades y criterios de prueba, referenciando
  F04, F02, F03, F05/F06, F07 y F08 del plan002; #1–#33 intactas.
- Spec completa #34 multipart: requirements/design/tasks/traceability.
  `spec_ready` significa preparada según el proceso del spec_author;
  frontmatter draft y aprobación humana sin marcar. Ninguna implementación.
- Se lanzó spec_author conforme a instrucciones locales; se interrumpió para
  responder al pedido de entrega inmediata durante la llamada, y el responsable
  terminó los documentos de spec. No se delegó implementación ni revisión de código.
- Gate exacto: aprobación humana de `specs/odc-multipart-protection/requirements.md`
  antes de código (AGENTS §3–4). Luego TDD, review y prueba humana por feature.
- **Passed**: init inicial y de cierre, exit 0; builds backend/frontend,
  62 suites/489 pruebas backend, 39 archivos/661 pruebas frontend, lint backend.
  La spec se cerró al terminar el init; validación documental/JSON posterior.
- **Passed**: JSON sin IDs/nombres duplicados, #1–#33 byte-semánticamente
  iguales al checkout base y F02–F08 referenciados cada uno una vez.
- **Passed**: SDK real Cloudinary 2.10.0 con configuración ficticia, sin red:
  expires_at=100/200 genera URL idéntica. pnpm why multer confirma 2.2.0 directo
  y vía Nest, sin ejecutar payloads peligrosos.
- **Not run**: nuevas pruebas multipart, carreras PostgreSQL, expiración de un
  activo real, rate limit y prueba humana. Requieren sus implementaciones/specs
  aprobadas y, donde aplique, entorno seguro de test.
- No se copiaron secretos; init usó .env.example en worktree, sin servicios,
  seeds ni acceso a datos productivos. Los hallazgos permanecen abiertos.
- Evidencia y alcance: `progress/explore_odc-hardening.md`. Main original
  conserva su estado limpio; normalización de routeTree generada por build se descarta.

---

## 2026-10-04 — Implementación #34, esperando prueba local humana

# Sesión activa

```text
feature: odc-multipart-protection (#34)
inicio: 2026-10-04 UTC
agentes lanzados: ninguno
estado: implementación; spec aprobada por humano en 3e07ccc (2026-10-03)
```

- Entorno de trabajo: /home/claude/sites/odc, rama audit/odc-hardening-20261001.
- Init inicial con bash init.sh: exit 0, 489 backend / 661 frontend, builds y lint backend verdes.
- Alcance exclusivo #34 R1–R7. Plan: tests HTTP reales primero; actualizar Multer directo/transitivo; límites y validación compartidos por ambas rutas; regresión y revisión C1–C6.
- El usuario hará la prueba humana en su equipo antes de done. Los tests aquí usarán puertos efímeros en loopback y providers externos aislados, sin DB ni Cloudinary reales.
- R5: rojo 341c48c, 2 fallos por Multer 2.2.0 directo y transitivo; actualización a 2.4.0 y override acotado verdes. Configuración de arrays se verificará junto a HTTP.
- R1–R7: suite HTTP real escrita antes de implementación: 34 fallos / 38 verdes (72 casos). R6 ya pasa como contrato conservado; no se introduce una regresión artificial en guards existentes.
- SDK/runtime inspeccionados: Multer 2.4.0 corrige la inclusión exacta de fileSize/parts; Busboy aún trunca fieldSize al alcanzar el límite. Se usará sentinela de un byte y validación UTF-8 del límite de negocio.
- Implementación f0ad2db: parser acotado, firmas PDF/JPEG/PNG sin dependencia nueva, MIME coincidente, campos planos/permitidos y límite UTF-8. Compartida entre las dos rutas.
- Focalizadas: 158/158 (72 HTTP reales, 2 dependencias, 84 controller). Build backend verde. Traces R1–R7 actualizadas inmediatamente tras commit de implementación.
- R2 usa Writable/pipeline nativos porque el byte de anticipación de Multer no debe entrar a un Buffer completo mayor de 10 MiB; tests instrumentan Buffer.concat.
- Cierre automático en curso; prueba humana reservada al usuario, sin marcar done.
- Ampliación exigida por R4 y almacenamiento nuevo: 170 focalizadas verdes, 84 HTTP + 2 dependencias + 84 controller; límites UTF-8 en ambos órdenes, opcionales y stream truncado sin efectos/hang.
- ESLint focalizado verde. Typecheck backend completo compara 70 errores históricos de tests contra baseline 3e07ccc: mismos 70, sin errores nuevos en archivos modificados. Build de aplicación verde.
- Guía de prueba humana creada en progress/verify_odc-multipart-protection.md; instalación/rebuild backend necesaria para actualizar también el Multer usado por Nest.
- Init final exit 0: 575 backend / 661 frontend, ambos builds y lint backend; git diff --check verde.
- Auto-revisión técnica C1–C6 en progress/impl_odc-multipart-protection.md. No se afirma revisión independiente ni prueba humana.
- Implementación lista para prueba local del usuario; #34 sigue in_progress. Cierre: archivar sesión, dejar current con plantilla, commits limpios y publicar la rama para sincronización con su equipo.


## 2026-10-05 — cierre técnico delegado de #34

Aprobación general del usuario para terminar #34–#39. #34 done con init exit 0
(575 backend / 661 frontend) y auto-revisión C1–C6; prueba humana en su equipo
no ejecutada, guía conservada. Revisión: review_odc-multipart-protection.md.
Siguiente feature única: #35.


## 2026-10-05 — #35 entrega técnica

Spec aprobada por delegación en f7425e5/6c11c7c. SDK real rojo3499c74→
verde52ac0f7; probe rojo ca7c853→verde41d94b7. Init exit0:610 backend/661
frontend, builds/lint. Acceso live NOT RUN, bloqueo productivo registrado en
verify_odc-temporary-file-delivery.md. Cierre técnico delegado; no se atribuye
al usuario prueba manual ni se afirma Cloudinary real comprobado.


## 2026-10-05 — #36 cierre técnico delegado

CAS nativo para las8mutaciones, historial atómico, error409. Test rojo08441ef→
fixf6a1f9c; refinamiento de fechas/DTOrojo528281d→verdef07ee5c. PostgreSQL
aisladoreal16checks,49testsdirigidos; initexit0:644backend/661frontend+builds/lint.
Typecheck70erroresprevios,ceroañadidos. Rollout SQL y guía en
verify_odc-concurrent-updates.md; ninguna base compartida ni producción tocada.
Prueba humana no ejecutada. Usuario indicó continuar y subir Cloudinary al
terminar; esa prueba live permaneceNOT RUN. Próxima featureúnica:#37.


## 2026-10-05 — #37 cierre técnico delegado

Spec f57c65e aprobada por delegación. Tests rojo0013ba7→verde6a64b0c,192
casos dominio/HTTP, int32/producto, calendario estricto y UUID400. Init exit0:
836backend/661frontend+builds/lint; typecheck70previos,cero nuevos.
Guía verify_odc-input-boundaries.md; prueba humana no ejecutada. Cloudinary
real diferido por indicación del usuario. Próxima featureúnica:#38.


## 2026-10-05 — #38 odc-orphan-file-recovery

# Sesión activa

```
feature: odc-orphan-file-recovery (#38)
inicio: 2026-10-05 UTC
agentes lanzados: ninguno
estado: preparando diseño de recuperación durable
```

Objetivo activo: completar #34–#39 en secuencia, aprobaciones delegadas por el
usuario. #34–#37 cerradas técnicamente. Último init836backend/661frontendverde,
PostgreSQL16carrerasverificadas, typecheck70erroresprevios sin nuevos.
Pruebas manuales del usuario no ejecutadas. Cloudinary live #35 NOT RUN;
usuario indicó continuar y configurar credenciales al terminar (2026-10-05).

#38: preparar trabajo durable ANTES de subir; reservar publicId único y token
privado de propiedad para impedir eliminar activos existentes. Asociación,
versión e historial deben cerrarse en la misma transacción. Conciliación de
resultado ambiguo consulta asociación y bloquea futuras escrituras del ticket
antes de borrar; no eliminar si no se puede resolver. Mantener error original,
trabajo fallido visible/idempotente y recuperación de ambas subidas. Se usará
PostgreSQL aislado; nunca barridos de activos antiguos ni DBs compartidas.

Spec aprobada por delegación en3ce6838. Tests rojos de reserva previa, compensación de ambas subidas y propiedad Cloudinary escritos; implementación aún no modificada.

Rojos17203d7:23 fallos/4 verdes en pruebas directas; PostgreSQL rojo por módulo
nuevo ausente. Implementación usa una función compartida para ambas subidas y
trabajo durable. 27/27 directas, 863 backend y 30 PostgreSQL (#36 + #38) verdes.
Worker agregado a verificación de jobs debidos/activos protegidos antes de cierre.
Cloudinary metadata context y operaciones por assetId verificados contra docs
primarias y SDK2.10.0. Live aún NOT RUN por instrucción del usuario.

Cierre: 8e6851d, init863backend/661frontendexit0; PostgreSQL31/31 (#36+#38),68 errores tsc previos y0 nuevos. Cloudinary live NOT RUN.


## 2026-10-05 — #39 y cierre #34–#39

# Sesión activa

```
feature: auth-login-rate-limit (#39)
inicio: 2026-10-05 UTC
agentes lanzados: ninguno
estado: preparando spec de límites compartidos y proxy confiable
```

Objetivo activo: completar #34–#39 en secuencia, aprobaciones delegadas por el
usuario. #34–#38 cerradas técnicamente. Último init863backend/661frontendverde,
PostgreSQL31/31 (#36+#38), typecheck68errores previos, cero nuevos.
Pruebas manuales NOT RUN. Cloudinary live #35/#38 NOT RUN; el usuario configurará
credenciales al terminar, indicó continuar. No se modificaron DBs compartidas.

#39: reutilizar PostgreSQL para límites atómicos entre instancias. Backend
actual usa Express sin trust proxy; Vite reenvía /api y no añade xfwd. Default
conservador: socket peer, ignorar XFF externo. Infraestructura de producción
externa no inspeccionada; trust proxy solo con allowlist explícita y proxy que
sanee/agregue dirección real del cliente. No confiar en headers arbitrarios.

Spec11e4f20 aprobada por delegación; límites60/IP/60s y5/cuenta/900s. Tests primero: HTTP/proxy y PostgreSQL entre2 instancias, sin cambios de implementación aún.

Rojo1501ce3: proxy4 fallos/13 verdes; PostgreSQL no cargaba sin nuevo módulo.
Con contadores implementados pero sin guard aplicado aún, HTTP demuestra cuatro
fallos reales (429/503 ausentes) y ocho pruebas de contador ya verdes. Contrato
401 existente conserva mensaje inglés Invalid credentials; test corregido.

#39 implementada: guard IP/cuenta compartido, reloj de DB, caducidad, cleanup,
allowlist estricta y canonicalización de IP. PostgreSQL12/12 y proxy22/22
(incluye bootstrap5) verdes. Formulario429/503 aprobado5de218d, rojoa5951c1
(6fallos/22verdes)→verde28/28. Typecheck68backend/18frontend previos,0 nuevos.
Init completo y PostgreSQL agregado en curso; no cerrar hasta sus resultados.

Implementación verde9419938; init880backend/672frontend y43PostgreSQL verdes.
Lint frontend tocado verde. Repetición final de init tras ajustes de lint/fixtures
antes del cierre técnico; no se marca done todavía.

Cierre técnico: implementación9419938, init final exit0 (880 backend /672 frontend),
builds y lint verdes,43/43 PostgreSQL aisladas. Typecheck68backend/18frontend
previos, cero nuevos; lint frontend tocado verde. Specs/cierre aprobados por
usuario mediante delegación antes de code, ninguna prueba humana inventada.
39/39 features registradas done. Cloudinary real y prueba manual NOT RUN por
instrucción del usuario; proxy productivo no inspeccionado. Guía combinada,
SQL036/038/039 y verificación del proveedor entregados. Sin merge/despliegue,
ninguna DB compartida tocada. Otros hallazgos plan002 no registrados siguen fuera.

## 2026-10-08 — Diagnóstico Cloudinary live desde Docker activo

Usuario solicita validar Cloudinary con las credenciales del .env y autoriza
pruebas desde el contenedor activo. Rama actual audit/odc-hardening-20261001,
odc-backend-1 montando C:/sites/odc/backend, SDK Cloudinary2.10.0.

- CLOUDINARY_CLOUD_NAME/API_KEY/API_SECRET presentes dentro del contenedor, sin
  espacios externos; no se imprimen valores, errores con secretos ni URLs firmadas.
- Cloudinary Admin API ping devuelve status:ok: autenticación real correcta.
- Probe mediante CloudinaryFileStorageService: PNG propio nuevo, authenticated,
  recurso image, formato png, metadata/context de propiedad correcto.
- Descarga firmada PNG HTTP200,90bytes,TTL300s. Limpieza con token incorrecto
  devuelve not_owned; token correcto elimina por assetId; repetición missing.
  El único archivo de este probe fue eliminado; exit0.
- Probe existente ejecutado mediante docker exec -e ODC_CLOUDINARY_TEST=1
  odc-backend-1 node scripts/verify-temporary-file-delivery.cjs.
  PASS para PDF/JPG/PNG: acceso inicial, rechazo de expiry manipulado, espera
  real300s, rechazo de URL original caducada y acceso con nueva URL autorizada.
  PASS R5 real; ejecución310.87s. Cleanup del script completado sin errores.
- Backend activo /api/health HTTP200,status:ok.

No se modifican .env, credenciales, permisos/políticas de cuenta, órdenes ni DB.
No se reinicia ni detiene Docker. Únicamente se crean/eliminan archivos propios
en rutas odc-test con UUID/overwrite:false. No se ejecutan barridos.
Opt-in del probe solo se establece para ese proceso, no para el backend.

El NOT RUN anterior pertenecía al entorno aislado sin las credenciales del
usuario; no era evidencia de credenciales inválidas. En este contenedor las
operaciones probadas autentican y tienen permisos funcionales.
Esto verifica proveedor y adaptador, no constituye prueba manual completa de
roles/UI con órdenes existentes, ni de todos los fallos DB/conciliación live #38.
No hay cambio de implementación, build/tests/init adicionales ni despliegue:
la evidencia de esta investigación son las llamadas reales al proveedor.


## 2026-10-08 — Flujo de negocio con Cloudinary real y Docker sincronizado

Usuario solicita repetir el flujo pendiente tras validar credenciales. Rama
audit/odc-hardening-20261001. Contenedores ODC estaban detenidos y se arrancan
sin recrearlos; no se tocan contenedores de otros proyectos.

Preparación: tres usuarios nuevos exclusivamente de prueba con nonce044f959d
(Ops/Admin/DG), contraseña aleatoria no publicada, mediante UserTypeOrmRepository
y bcrypt. No se cambian usuarios ni órdenes previos. Se conservan estas cuentas
y las órdenes de prueba para inspección; no se simulan compras/pagos reales.

Primera ejecución UI: creación/envío, aprobación presupuesto, aprobación compra,
registro pago, comprobantes y facturas con PDF/JPG/PNG. Órdenes00002–00004 llegan
a COMPLETADA con referencia de comprobante omitida y facturas mínimas/parciales.
Comprobante con referencia y factura con cuatro metadatos válidos devolvían400
Too many parts; ningún ticket extra ni transición se persistía por ese rechazo.

Causa de entorno encontrada: node_modules del volumen Docker tenía Multer2.2.0
directo y transitivo de Nest, mientras package.json/lockfile exigen2.4.0.
Se ejecuta docker exec odc-backend-1 pnpm install --frozen-lockfile
--config.confirmModulesPurge=false. Primera llamada supera180s; repetición
confirma Already up to date/exit0. Se reinicia SOLO odc-backend-1. Verificación
runtime: Multer directo2.4.0 y Nest2.4.0; /api/health200.
No se editan package.json, lockfile, .env ni código de aplicación.

Regresión live con instalación correcta: nuevas órdenes00005–00007 preparadas
por API con los roles propios, comprobantes con referencia y facturas con TODOS
los metadatos enviados desde UI, respectivamente PDF/JPG/PNG. Las seis subidas
devuelven200 y conservan referencia, número/fecha factura, fecha almacén y
observaciones. Las tres nuevas órdenes quedan COMPLETADA. Too many parts ya no
ocurre con2.4.0: no se atribuye como fallo vigente al código de la rama.

Órdenes conservadas como PRUEBA/no compra real:
- ODC-2026-00002 PDF: 2cba2dee-0072-4689-8c65-24b5a894eb04.
- ODC-2026-00003 JPG: cefede7b-8800-49c7-80b7-5cfc7536814b.
- ODC-2026-00004 PNG: 3d36b8d1-a09a-43c9-84f0-280e09435ff7.
- ODC-2026-00005 PDF completo: 106c9d85-7d9b-45cf-9f8b-f5b1185cf258.
- ODC-2026-00006 JPG completo: 2f6cfe53-4dd9-46ff-ac40-c7a160cb2eb2.
- ODC-2026-00007 PNG completo: 3a7175a6-25b8-43a1-9e53-05e281a3f940.

Evidencia real: seis órdenes/version6/siete eventos cada una en secuencia completa;
doce tickets associated, uploadConfirmed:true, attempts0, sin retry/protected
entre estos tickets. Doce documentos descargados en los tres roles (36 descargas
HTTP200); SHA256 coincide con originales PDF440bytes/JPG759bytes/PNG90bytes.
Backend redirige302 a Cloudinary, TTL300s; sin sesión401 y rol incorrecto para
subida403. Visor PDF real en navegador funciona. La caducidad física300s ya se
verificó en el diagnóstico live anterior; no se repite esa espera aquí.

Notificaciones Docker/UTC: eventos completados visibles en los tres roles;
feed limitado20. Marcar leídas Ops desde UI:25→0, Admin22/DG22 permanecen; reload
mantiene lectura. El fallo previo de backend Windows/local frente a DBUTC no
está corregido por código y no se extrapola el éxito Docker a ese entorno.

Defectos aún observados:
- Historial se vacía en pantalla inmediatamente tras subidas; GET/API/DB conservan
  seis/siete eventos y reload restaura el historial. Sigue ocurriendo con2.4.0.
- React Hydration failed en fechas: SSR UTC21:40/22:38 y navegador local15:40/16:38.
  Durante carga puede perderse la interacción inicial; una factura se envió
  como form HTML antes de hidratar, navegó a ? y borró captura sin persistir.
  Para completar la prueba se espera a que el form tenga handler React antes
  de interactuar; no se suprime el error ni se cambia zona para ocultarlo.

No se inyectan fallos DB ni limpieza destructiva sobre esta DB compartida.
Solo asociación durable exitosa de #38 comprobada live; compensación/commit
ambiguo/concurrencia mantienen la evidencia PostgreSQL aislada previa, no se
afirma nueva verificación live de esos fallos.

Navegadores de prueba cerrados. Docker queda activo para inspección del usuario.
No hay scripts temporales añadidos, merge, cambios de implementación ni nuevo
build/tests/init: investigación con escenario real y sincronización del runtime.


## 2026-10-17 — #40 historial e hidratación del detalle de ODC

- Solicitud: corregir el historial que desaparecía tras subir comprobantes/facturas y el error de hidratación por zonas horarias. Una sola feature: odc-detail-history-hydration.
- Spec aprobada explícitamente por el usuario antes de código (caf5249). Se completó init inicial verde tras corregir la selección de pnpm y usar workers threads en Windows; una suspensión del equipo afectó una pasada anterior.
- Historial: create/update retornaban toDomain(saved) sin historyRows. Ahora cargan los eventos persistidos dentro de la misma transacción, tras guardar evento y ticket, conservando versión/estado, locks, atomicidad y compensación.
- Fechas: formatDate fija es-MX/America/Mexico_City. El calendario conserva su anclaje UTC. El formulario nuevo muestra Pendiente hasta recibir la creación real, sin reloj durante render.
- TDD: backend 3384374 → def6983 (refinamiento de tipos b374475); instantes/SSR 6b80cdc → 2784804; formulario nuevo 0460cba → 60bb73b. Contratos ya correctos preservados con ea4f4c2 y fd84581, sin fabricar fallos.
- Verificación final: builds backend/frontend, 73 suites/885 pruebas backend, 41 archivos/691 pruebas frontend y lint backend verdes. Init propio del reviewer y de cierre del líder terminaron exit0. PostgreSQL aislado 38/38, repetido independientemente; sus contenedores fueron eliminados.
- Revisión independiente APROBADA: progress/review_odc-detail-history-hydration.md. Reportes de implementación y guía de comprobación conservados. Trazabilidad R1–R7 completa; feature #40 done, 40/40 registradas done.
- El typecheck adicional de frontend conserva 18 errores previos, sin nuevos. La hidratación usa React real en jsdom y simula únicamente el default de zona de Intl. Prueba manual del stack completo y Cloudinary live no ejecutadas en esta entrega; no se tocaron datos de negocio ni se desplegó.
- Se preservaron las modificaciones previas del usuario en routeTree/current/history y las configuraciones locales de pnpm. El commit de historial incorpora únicamente este resumen, sin absorber la evidencia previa no confirmada del usuario.


---

## 2026-10-17 — dev-startup-dependency-reuse (#41) — done

- Spec aprobada explícitamente por el usuario antes de implementar (ac58a0a). Una sola feature; requisitos R1-R7 completos y revisión independiente APROBADA.
- pnpm10.34.6 exacto en ambos manifiestos, imágenes y comandos Corepack. El arranque diario comprueba entradas/metadatos conocidos sin instalación, descargas ni recorrido de node_modules; las entradas obsoletas muestran setup explícito.
- Preparación congelada separada, marcas locales publicadas solo tras éxito estable; instala únicamente por petición explícita. Init conserva builds, todas las pruebas y lint sin reinstalar, con concurrencia limitada.
- Docker preserva volúmenes, instala durante build y reutiliza snapshots/paquetes al arrancar. Ensayos aislados: fresh/warm/restart, marca ausente, sync offline y bind real con YAML local divergente; Vite inició y reinició sin red/install. Se retiraron exclusivamente recursos de prueba propios.
- TDD: 2bc1258→10ba366 (Docker), 385601a/fbd69ee→e015495 (helper), 0657a35→6ec5694 (init). Traceability completa y 34 pruebas de tooling.
- Baseline verde; init final del líder y repetición independiente del reviewer exit0: ambos builds, 73 suites/885 pruebas backend, 41 archivos/691 frontend, 34 tooling (1,610 total) y lint. Comprobación caliente host preserva mtimes; medición de dos checks 18.79ms, sin garantía de tiempo total del servidor.
- Host preparado una vez, Already up to date. Guía docs/development.md cubre preparación/arranque/sync/verificación; Docker con volúmenes antiguos o configuración local distinta requiere preparación explícita inicial.
- Se preservaron bytes de configuraciones YAML locales y lockfiles, tiendas existentes y datos PostgreSQL. Las modificaciones previas del usuario en routeTree/current/history y YAML sin seguimiento no se absorben en commits. Este historial se agrega selectivamente sin incluir las 107 líneas previas ajenas sin confirmar.
- Observación adicional: procesos auxiliares Node de Hostinger consumen memoria fuera del proyecto; solo diagnóstico de lectura, sin cerrarlos ni cambiar configuración externa.
- Evidencia: progress/impl_dev-startup-dependency-reuse.md, informes tooling/Docker y progress/review_dev-startup-dependency-reuse.md. Estado final de registro: 41/41 done.


---

## 2026-10-18 — Documentación pendiente y limpieza local de la rama

- Solicitud del usuario: guardar la documentación pendiente y conservar la configuración local de pnpm fuera de Git. Rama codex/odc-history-hydration-startup.
- Se guardan las 107 líneas históricas de verificación Cloudinary/Docker del 8 de octubre sin alterar su evidencia. progress/current.md conserva la plantilla base sin sesión activa.
- backend/pnpm-workspace.yaml y frontend/pnpm-workspace.yaml permanecen físicamente y con SHA256 idénticos; se excluyen únicamente mediante .git/info/exclude, sin versionar sus políticas ni cambiar .gitignore compartido.
- routeTree.gen.ts coincide con el blob versionado; se refrescó su entrada del índice sin introducir cambios de contenido ni ocultar el seguimiento del archivo.
- Verificación ./init.sh exit0: ambos builds, 34 pruebas tooling, 73 suites/885 pruebas backend, 41 archivos/691 pruebas frontend (1,610 total) y lint. Sin instalaciones de dependencias ni cambios de implementación.


---

## 2026-10-20 — odc-multi-line-items (#42) — done

- El usuario aprobó `specs/odc-multi-line-items/requirements.md` antes de implementar. Se trabajó en la rama activa `codex/odc-history-hydration-startup`, sin publicar commits.
- ODC ahora conserva partidas ordenadas, calcula el total agregado, admite el formato legacy de una partida y ofrece agregar/quitar partidas en creación, borradores y rechazadas. Listas y detalle muestran las partidas; una migración versionada hace backfill preservando cabeceras, importes, estados e historial.
- TDD R1–R7 trazado; los mensajes de implementación usan el scope `odc-multi-line-items` y R-ids. La primera revisión encontró una expectativa obsoleta del dashboard y un mensaje fuera de convención; ambos quedaron corregidos antes de la segunda revisión.
- Verificación final del líder: `init.sh` exit 0 después de cerrar la feature; builds backend/frontend, 34 pruebas tooling, 84 suites/935 pruebas backend, 41 archivos/697 pruebas frontend y lint. Revisión independiente C2–C6 APROBADA en `progress/review_odc-multi-line-items.md`.
- Playwright visual no se ejecutó: el puerto 5432 está ocupado por `pet-tracker-postgres`; el intento previo limpió únicamente los contenedores ODC que había creado. La limitación queda en los reportes de implementación.
- IVA, documentos de cotización y el concentrado de jueves enviado a Administración y después a Dirección General permanecen como siguientes features, sujetas a sus specs y aprobación humana.


---

## 2026-11-03 — spec de IVA en ODC (#43) — pendiente de aprobación

- En la rama `codex/odc-history-hydration-startup` se registró `odc-vat-16-percent` y se redactaron requisitos, diseño, tareas y trazabilidad. La feature queda en `spec_ready`; la casilla humana permanece vacía y no se implementó código.
- La propuesta fija IVA del 16 % sobre el subtotal, redondeo por orden e importes históricos sin IVA. Un borrador histórico aplica IVA al guardar, con proyección y aviso en el formulario. Se solicita confirmar el tratamiento de rechazadas históricas y de transiciones sin guardado previo.
- `init.sh` inicial y de cierre terminaron con exit 0: builds, 34 pruebas tooling, 84 suites/935 pruebas backend, 41 archivos/697 pruebas frontend y lint. Se usó una copia LF temporal por el shebang CRLF del checkout Windows, retirada al finalizar.


---

## 2026-11-03 — IVA 16 % en ODC (#43) — completada

- Spec aprobada por el usuario y ejecutada en `codex/odc-history-hydration-startup`. Se calculan subtotal, IVA y total en centavos; las órdenes históricas conservan tasa cero, con la conversión de borradores y el tratamiento de rechazadas aprobados.
- Trazabilidad R1–R7 completa; la revisión independiente aprobó tras corregir integridad de partidas, hidratación, límites de captura y espacios Unicode en las migraciones.
- `init.sh` final: builds, 34 pruebas tooling, 954 backend, 707 frontend y lint verdes. PostgreSQL aislado: 18 pruebas SQL y 26 de persistencia/concurrencia; revisión visual de formulario y detalle en escritorio y móvil.
- Se respaldó y restauró la base local, se ensayaron las migraciones y luego se aplicaron localmente: 8 partidas reconciliadas, 10 órdenes con importes históricos conservados y 56 eventos. No se migraron bases compartidas.


---

## 2026-11-10 — spec de cotizaciones en ODC (#44) — pendiente de aprobación

- En la rama `codex/odc-history-hydration-startup` se prepararon requisitos R1–R7, diseño, tareas y trazabilidad para adjuntar cotizaciones; no se implementó código ni se aprobaron los requisitos.
- Se propone cargar y retirar únicamente en borradores propios guardados; se consulta si también deben corregirse adjuntos de una ODC rechazada. Los archivos son opcionales, PDF/JPG/PNG de hasta 10 MiB cada uno, consultables por roles autorizados.
- `init.sh` inicial y final: builds, 34 pruebas tooling, 954 pruebas backend, 707 frontend y lint verdes. Copias LF temporales retiradas.
- El concentrado semanal permanece como siguiente feature después de las cotizaciones y requiere su propia spec y aprobación.


---

## 2026-11-13 — ajuste de spec de cotizaciones (#44)

- El usuario aprobó por chat agregar y retirar cotizaciones en ODC rechazadas antes de reenviarlas. Se ajustaron requisitos, diseño, tareas y criterios para borradores y rechazadas propias.
- La casilla de aprobación en requirements permanece sin marcar: el gate de `AGENTS.md` exige marca humana antes de implementar. No se inició código ni se cambió el estado a in_progress.
- `init.sh` inicial y de cierre terminaron verdes: builds, 34 pruebas tooling, 954 backend, 707 frontend y lint. Docker Desktop no estaba activo; no se realizaron migraciones ni pruebas PostgreSQL aisladas.


---

## 2026-12-18 — tokens del rediseño 2026 (#46) — completada

- Rama `feat/odc-redesign`. Spec aprobada por humano el 2026-11-30; TDD R1–R14 sobre `frontend/src/styles.css` y `styles.tokens.test.ts` (paleta monocroma clara y oscura, pares de estado ≥4.5:1, roles inversos, radios, sombras y tipografía como tokens). Detalle en `progress/impl_redesign-theme-tokens.md`.
- 2026-12-13: rama al día con `origin/main` (merge `6cc998e`, features 40–44); se retiró el workaround de `pnpm-workspace.yaml`, superado por la feature 41. `init.sh` verde: build, 954 pruebas backend, 878 frontend y lint.
- R14: acta en navegador real (Chrome 159 vía Playwright) completada el 2026-12-13 (22:36 hora local); veredicto humano AFIRMATIVO de Alexis el 2026-12-18, confirmado directamente ante el reviewer (Codex, panel herdr `review-46`) tras un primer rechazo por no poder verificar la autoría a través del leader. Revisión C2–C6 APROBADA en `progress/review_redesign-theme-tokens.md`; trazabilidad sin filas pendientes.
- Observación `bg-input/50` (relleno gris pesado de Input/Select/Textarea, contorno ~1.7:1): aceptada en la 46 y registrada como criterio de aceptación de la feature 47.
- Harness: `init.sh` pasa a ser ejecutable en git (100644 → 100755). Los subagentes se lanzan desde ahora como Codex en paneles de herdr.
- Siguiente: commits y PR de `feat/odc-redesign`; después la 44 (cotizaciones) en rama propia desde `main`.

---

## 2026-12-18 — Backend de odc-quotation-attachments (#44)

15:52–16:02, rama `feat/odc-quotation-attachments`. Ciclos TDD de asociación, multipart, permisos, retirada, recuperación, DTO y migración 042. Verificación inicial y final en verde. Pasaron 76 pruebas e2e de ODC en PostgreSQL 16 aislado. Contenedor detenido. Contrato y evidencia en `progress/impl_odc-quotation-attachments-backend.md`. Continúan frontend de R6 y revisión.


---

## 2026-12-18 — cotizaciones en ODC (#44) — completada

- Rama `feat/odc-quotation-attachments` desde `origin/main` (más el cherry-pick de `init.sh` ejecutable). La spec del 2026-11-13 se marcó aprobada el 2026-12-18 y Alexis confirmó la aprobación en persona ante el reviewer.
- Subagentes Codex en paneles de herdr: implementer backend (R1–R5, R7 y la API de R6), implementer frontend (R6), dos rondas de corrección y tres revisiones independientes.
- Revisión 1 RECHAZADA: lote cortado por un 409 con cambio de estado, reintento incierto sin identificar tras el envío y orden de commits C4/C5. Revisión 2 RECHAZADA: diálogo sin salida si la orden vuelve a RECHAZADA durante un reintento. Revisión 3 APROBADA; C4/C5 quedan como excepciones históricas documentadas, sin reescribir el historial.
- Verificación: `init.sh` verde (34 tooling, 964 backend, 720 frontend, build y lint); 77 e2e en PostgreSQL 16 aislado, incluidas la migración 042 y su rollback. Almacenamiento simulado: Cloudinary no se contactó.
- Despliegue: aplicar `042-odc-quotations.sql` con respaldo y con escrituras y workers detenidos (ver `progress/impl_odc-quotation-attachments-backend.md`). No se migró ninguna base compartida.


---

## 2026-12-23 — shell del rediseño 2026 (#47) — completada

- Rama `feat/redesign-layout-shell` desde `main` (`4d562a9`). El usuario aprobó la spec en el chat con las decisiones D1 a D6 según lo recomendado. TDD de R1 a R16: sidebar con contador de tareas, barra superior con «Nueva orden» y usuario, sidebar modal en teléfono y contorno visible en los controles compartidos. Sin cambios en backend, dependencias ni rutas. Detalle en `progress/impl_redesign-layout-shell.md`.
- Revisión independiente APROBADA sin hallazgos bloqueantes (`progress/review_redesign-layout-shell.md`). `init.sh` verde: 34 pruebas tooling, 964 backend, 1006 frontend, builds y lint. E2e de la feature: 8 de 8 en Chromium.
- R16: veredicto humano AFIRMATIVO del 2026-12-23, dado en el chat, que acepta el truncado del título a 768 px y el del nombre de usuario.
- Pendiente fuera de esta feature: `executive-workspace.spec.ts:126` busca una etiqueta de precio anterior al IVA; `dashboard-template` (dg) falló una vez y pasó 4 de 4 al repetir, sin causa aislada. Los filtros recortados de Mis tareas a 768 px pasan a la feature 49.
- No verificado: otros navegadores, teléfono físico, lector de pantalla y zoom.
