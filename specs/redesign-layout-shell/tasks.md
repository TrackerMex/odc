---
feature: "redesign-layout-shell"
status: draft        # draft | approved
tags: [harness, spec, frontend, design-system, layout, accessibility, redesign]
---

# Tareas — [[redesign-layout-shell]]

> Disciplina TDD. Cada tarea corresponde a un requisito de [[requirements]] y
> tiene siempre los mismos 3 sub-items, en este orden.

Orden recomendado: R11 a R13 (primitivos), R1 a R5 (sidebar), R6 a R8 (barra),
R9 y R10 (teléfono), R15, R14 y R16. Las pruebas e2e y R16 necesitan el stack completo
levantado (ver `docs/verification.md`).

## R1 — Marca y superficie

Prueba: `app-layout.test.tsx`: clases de marca, lienzo, área de trabajo y radios; `styles.tokens.test.ts`: `sidebar-inner` usa `--sidebar`.

- [x] (1) Escribir test que falla para R1
- [x] (2) Implementación mínima que lo pasa
- [x] (3) Refactor con tests verdes

## R2 — Navegación por rol

Prueba: `app-layout.test.tsx`: enlaces dentro de «Navegación principal» para cada uno de los tres roles.

- [x] (1) Escribir test que falla para R2
- [x] (2) Implementación mínima que lo pasa
- [x] (3) Refactor con tests verdes

## R3 — Ítem activo

Prueba: `app-layout.test.tsx`: un solo `aria-current` en el sidebar y sus clases; `styles.tokens.test.ts`: contraste 4.5:1 en ambos temas.

- [x] (1) Escribir test que falla para R3
- [x] (2) Implementación mínima que lo pasa
- [x] (3) Refactor con tests verdes

## R4 — Contador de tareas

Prueba: `app-layout.test.tsx`: llamada con `month: 'all'`, nombre, descripción singular y plural, «99+», foco y `ODC_MUTATED_EVENT`.

- [x] (1) Escribir test que falla para R4
- [x] (2) Implementación mínima que lo pasa
- [x] (3) Refactor con tests verdes

## R5 — Contador sin dato

Prueba: `app-layout.test.tsx`: fallo, primera carga, cero, respuesta fuera de orden y desmontaje.

- [x] (1) Escribir test que falla para R5
- [x] (2) Implementación mínima que lo pasa
- [x] (3) Refactor con tests verdes

## R6 — Acción «Nueva orden» en la barra

Prueba: `app-layout.test.tsx`: presente en el `header` solo para `DIRECTOR_OPS`, con destino, nombre y transición.

- [x] (1) Escribir test que falla para R6
- [x] (2) Implementación mínima que lo pasa
- [x] (3) Refactor con tests verdes

## R7 — Usuario con rol en la barra

Prueba: `app-layout.test.tsx`: instancia única en el `header`, rol legible por cada rol, correo y cierre de sesión. Aplicar aquí la enmienda de `frontend-foundation` R11.

- [x] (1) Escribir test que falla para R7
- [x] (2) Implementación mínima que lo pasa
- [x] (3) Refactor con tests verdes

## R8 — Convivencia y teclado

Prueba: `app-layout.test.tsx`: orden de los controles; `styles.tokens.test.ts`: contraste del número de notificaciones; e2e: tabulación, Escape y retorno del foco.

- [x] (1) Escribir test que falla para R8
- [x] (2) Implementación mínima que lo pasa
- [x] (3) Refactor con tests verdes

## R9 — Sidebar colapsable en teléfono

Prueba: `app-layout.test.tsx` con ancho de teléfono: nombre en español y cierre al navegar; e2e: foco al abrir y al cerrar por las tres vías.

- [x] (1) Escribir test que falla para R9
- [x] (2) Implementación mínima que lo pasa
- [x] (3) Refactor con tests verdes

## R10 — Sin scroll horizontal

Prueba: e2e `redesign-layout-shell.spec.ts`: `scrollWidth` en los cinco anchos, con sidebar abierto y cerrado, y objetivos de 44×44 px.

- [x] (1) Escribir test que falla para R10
- [x] (2) Implementación mínima que lo pasa
- [x] (3) Refactor con tests verdes

## R11 — Contorno en reposo

Prueba: `primitives.tokens.test.tsx`: `border-input` y sin `bg-input/50` en los cuatro controles; `styles.tokens.test.ts`: 3:1 del borde y 4.5:1 del placeholder.

- [x] (1) Escribir test que falla para R11
- [x] (2) Implementación mínima que lo pasa
- [x] (3) Refactor con tests verdes

## R12 — Contorno deshabilitado

Prueba: `primitives.tokens.test.tsx`: sin `disabled:opacity-50`, con relleno y texto atenuados; `styles.tokens.test.ts`: 3:1 contra `--muted`.

- [x] (1) Escribir test que falla para R12
- [x] (2) Implementación mínima que lo pasa
- [x] (3) Refactor con tests verdes

## R13 — Contorno inválido y con foco

Prueba: `primitives.tokens.test.tsx`: borde `--destructive` sin variante oscura al 50% y borde `--ring`; `styles.tokens.test.ts`: 3:1 en ambos temas.

- [x] (1) Escribir test que falla para R13
- [x] (2) Implementación mínima que lo pasa
- [x] (3) Refactor con tests verdes

## R14 — Contratos existentes

Prueba: Sin prueba nueva: registrar la suite completa en verde y comprobar con `git diff --name-only main` que no cambian `backend/`, `package.json`, el lockfile ni las rutas.

- [x] (1) Escribir test que falla para R14: no aplica uno nuevo; ejecutar la suite y anotar qué contratos rompe el cambio
- [x] (2) Implementación mínima que lo pasa: corregir el shell, no las pruebas, salvo la enmienda declarada
- [x] (3) Refactor con tests verdes: `pnpm test`, `pnpm lint` y `pnpm build` completos

## R15 — Documentación

Prueba: `design-system.guardrails.test.ts`: `DESIGN.md` y `MASTER.md` ya no contienen las frases obsoletas de R15.

- [x] (1) Escribir test que falla para R15
- [x] (2) Implementación mínima que lo pasa
- [x] (3) Refactor con tests verdes

## R16 — Verificación en navegador

Prueba: `design-system.guardrails.test.ts`: existe el acta con sus cuatro encabezados.

- [x] (1) Escribir test que falla para R16
- [x] (2) Implementación mínima que lo pasa: capturas y acta, con el veredicto pendiente de una persona
- [ ] (3) Refactor con tests verdes: corregir los hallazgos y repetir las capturas afectadas. Tests en verde; quedan hallazgos abiertos en la sección 3 del acta, a la espera del veredicto humano
