---
feature: "redesign-theme-tokens"
status: draft        # draft | approved
tags: [harness, spec, frontend, design-system, tokens, dark-mode, redesign]
---

# Trazabilidad — [[redesign-theme-tokens]]

| Requisito | Test (archivo::nombre) | Commit (hash + mensaje) |
|---|---|---|
| R1 | `frontend/src/styles.tokens.test.ts`::"R2: paleta del MASTER §1 en :root" (28 literales + "--background y --card son distintos" + "--accent-action es el mismo verde que --status-done en tema claro") | test `f42cf5e` test(redesign-theme-tokens): expect monochrome palette, new roles and dark invariants (R1,R2,R3,R4,R5,R7) · impl `0e87fc7` feat(redesign-theme-tokens): monochrome warm palette, new roles and defined dark mode (R1,R2,R3,R4,R5,R7) |
| R2 | `frontend/src/styles.tokens.test.ts`::"R4: 8 pares --status-* / --status-*-surface en light y dark" (`--status-%s vale %s en tema claro`, `--status-%s-surface vale %s en tema claro`, "declara las 32 variables de estado") | test `f42cf5e` test(redesign-theme-tokens): expect monochrome palette, new roles and dark invariants (R1,R2,R3,R4,R5,R7) · impl `0e87fc7` feat(redesign-theme-tokens): monochrome warm palette, new roles and defined dark mode (R1,R2,R3,R4,R5,R7) |
| R3 | `frontend/src/styles.tokens.test.ts`::"redesign-theme-tokens R3: roles nuevos sin segunda fuente de verdad" (declaración en :root y .dark, `@theme inline expone %s como color`, "ningún otro archivo de src/ declara tokens de color del tema") | test `f42cf5e` test(redesign-theme-tokens): expect monochrome palette, new roles and dark invariants (R1,R2,R3,R4,R5,R7) · impl `0e87fc7` feat(redesign-theme-tokens): monochrome warm palette, new roles and defined dark mode (R1,R2,R3,R4,R5,R7) |
| R4 | `frontend/src/styles.tokens.test.ts`::"redesign-theme-tokens R4: modo oscuro definido por invariantes" (orden de lightness, superficie inversa elevada, estados L 0.82/0.29 con hue de :root, alias de tinta) | test `f42cf5e` test(redesign-theme-tokens): expect monochrome palette, new roles and dark invariants (R1,R2,R3,R4,R5,R7) · impl `0e87fc7` feat(redesign-theme-tokens): monochrome warm palette, new roles and defined dark mode (R1,R2,R3,R4,R5,R7) |
| R5 | `frontend/src/styles.tokens.test.ts`::"redesign-theme-tokens R5: contraste de los pares nuevos en ambos temas" (4.5:1 y 3:1) + "R5: contraste WCAG 2.1 >= 4.5:1 en los pares auditados" (23, estados y 5 pares) + "ui-surfaces-detail-forms R3" (destructive/3) | test `f42cf5e` test(redesign-theme-tokens): expect monochrome palette, new roles and dark invariants (R1,R2,R3,R4,R5,R7) · impl `0e87fc7` feat(redesign-theme-tokens): monochrome warm palette, new roles and defined dark mode (R1,R2,R3,R4,R5,R7) |
| R6 | `frontend/src/styles.tokens.test.ts`::describes "ui-dark-mode-chroma R1"–"R11" sin modificar (en rojo solo R8 por los literales nuevos antes de implementar; verde tras el impl) + describe "R6: radios y escala de espaciado" de la 23 sin modificar | test `f42cf5e` test(redesign-theme-tokens): expect monochrome palette, new roles and dark invariants (R1,R2,R3,R4,R5,R7) · impl `0e87fc7` feat(redesign-theme-tokens): monochrome warm palette, new roles and defined dark mode (R1,R2,R3,R4,R5,R7) |
| R7 | `frontend/src/styles.tokens.test.ts`::"redesign-theme-tokens R7: regla monocroma s <= 0.02 en neutros" | test `f42cf5e` test(redesign-theme-tokens): expect monochrome palette, new roles and dark invariants (R1,R2,R3,R4,R5,R7) · impl `0e87fc7` feat(redesign-theme-tokens): monochrome warm palette, new roles and defined dark mode (R1,R2,R3,R4,R5,R7) |
| R8 | pendiente | pendiente |
| R9 | pendiente | pendiente |
| R10 | pendiente | pendiente |
| R11 | pendiente | pendiente |
| R12 | pendiente | pendiente |
| R13 | pendiente | pendiente |
| R14 | pendiente | pendiente |

Regla: el reviewer no aprueba si alguna fila queda "pendiente".
Convención de commit: `feat(redesign-theme-tokens): <desc> (R1,R2)`.
El implementer actualiza esta tabla tras cada commit; el reviewer la valida
al aprobar (ver [[../../docs/specs|specs]] y [[../../CHECKPOINTS|CHECKPOINTS]] C5).
