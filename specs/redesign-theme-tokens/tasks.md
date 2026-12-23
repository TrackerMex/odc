---
feature: "redesign-theme-tokens"
status: draft        # draft | approved
tags: [harness, spec, frontend, design-system, tokens, dark-mode, redesign]
---

# Tareas — [[redesign-theme-tokens]]

> Disciplina TDD. Cada tarea corresponde a un requisito de [[requirements]] y
> tiene siempre los mismos 3 sub-items, en este orden. Todos los tests viven en
> `frontend/src/styles.tokens.test.ts` salvo que se indique otra cosa.

## R1 — valores claros de los tokens semánticos existentes

- [ ] (1) Escribir test que falla para R1: sustituir la tabla `MASTER` del describe "R2" de la 23 por los valores `:root` de la tabla normativa
- [ ] (2) Implementación mínima que lo pasa: actualizar `:root` en `styles.css`
- [ ] (3) Refactor con tests verdes

## R2 — pares de estado en claro

- [ ] (1) Escribir test que falla para R2: sustituir `LIGHT_FOREGROUNDS` y añadir las 8 superficies esperadas
- [ ] (2) Implementación mínima que lo pasa: actualizar los 16 `--status-*` de `:root`
- [ ] (3) Refactor con tests verdes

## R3 — roles nuevos `--canvas` e `--inverse-*` sin segunda fuente de verdad

- [ ] (1) Escribir test que falla para R3: exigir los 8 roles en `:root`, `.dark` y `@theme inline`, y que ningún otro archivo de `src/` los declare
- [ ] (2) Implementación mínima que lo pasa: declarar los roles y sus `--color-*`
- [ ] (3) Refactor con tests verdes

## R4 — modo oscuro definido (orden de L, bandas de estado, alias de tinta)

- [ ] (1) Escribir test que falla para R4: afirmar el orden de lightness, `L 0.82`/`0.29` con el hue de `:root` y los alias de `--foreground`
- [ ] (2) Implementación mínima que lo pasa: escribir `.dark` con los valores de la tabla normativa
- [ ] (3) Refactor con tests verdes

## R5 — contraste ≥ 4.5:1 por par en ambos temas; 3:1 de `--ring` e `--input`

- [ ] (1) Escribir test que falla para R5: añadir los pares nuevos (estados, `muted`, `accent`, `sidebar`, `destructive`, `inverse-*`), `--ring` ≥ 3:1 y `--input` ≥ 3:1 sobre `--card`, `--popover`, `--background`, `--sidebar`, `--secondary` y `--muted` en ambos temas
- [ ] (2) Implementación mínima que lo pasa: ajustar los valores que fallen; con la tabla normativa (incluido `--input` `#8A8A87`/`#767674`) ya cumplen
- [ ] (3) Refactor con tests verdes

## R6 — invariantes de la 24 intactos

- [ ] (1) Escribir test que falla para R6: ejecutar los tests de la 24 sin modificar sus aserciones; deben fallar solo los literales de R1/R2 antes de implementar; el describe "R6" de la 23 (radios) sigue verde sin cambios
- [ ] (2) Implementación mínima que lo pasa: ninguna más allá de R1–R4; comprobar `git diff` de las aserciones de la 24
- [ ] (3) Refactor con tests verdes

## R7 — regla monocroma (`s ≤ 0.02` en neutros)

- [ ] (1) Escribir test que falla para R7: recorrer los tokens neutros de `:root` y `.dark` y exigir `s ≤ 0.02`
- [ ] (2) Implementación mínima que lo pasa: corregir el neutro que lo incumpla
- [ ] (3) Refactor con tests verdes

## R8 — `color-scheme` y mejora `prefers-contrast: more` para separadores

- [ ] (1) Escribir test que falla para R8: exigir `color-scheme` en ambos bloques y que, dentro del `@media`, `--border` y `--sidebar-border` igualen a `--input` de su tema (≥ 3:1), leyendo el bloque por separado
- [ ] (2) Implementación mínima que lo pasa: añadir las declaraciones y el `@media` después de `:root` y `.dark`
- [ ] (3) Refactor con tests verdes

## R9 — radios nuevos sin cambiar los existentes

- [ ] (1) Escribir test que falla para R9: exigir `--radius-container: 1.5rem` y `--radius-tile: 0.875rem` en `@theme inline`, sin modificar el describe "R6" de la 23
- [ ] (2) Implementación mínima que lo pasa: añadir los dos radios nuevos; no tocar `--radius`, `--radius-card` ni `--radius-badge`
- [ ] (3) Refactor con tests verdes

## R10 — sombras como tokens con variante oscura

- [ ] (1) Escribir test que falla para R10: exigir `--elevation-*` en ambos temas y `--shadow-block`/`--shadow-mark` en `@theme inline`
- [ ] (2) Implementación mínima que lo pasa: declarar las variables y su exposición
- [ ] (3) Refactor con tests verdes

## R11 — escala tipográfica e Inter; `tabular-nums` sin alias

- [ ] (1) Escribir test que falla para R11: exigir los 6 `--text-*` con sus sub-propiedades, `'Inter Variable'` primero y la ausencia de alias de cifras tabulares
- [ ] (2) Implementación mínima que lo pasa: declarar la escala en `@theme inline`
- [ ] (3) Refactor con tests verdes

## R12 — MASTER, DESIGN y enmiendas registradas

- [ ] (1) Escribir test que falla para R12: exigir los hex de R1/R2 en `MASTER.md` y la mención de `redesign-theme-tokens` en las enmiendas de las specs 23 y 24
- [ ] (2) Implementación mínima que lo pasa: actualizar `MASTER.md` §1/§2/§9 más una subsección de tokens del rediseño (sin tocar §4), sincronizar `/DESIGN.md` y añadir las filas de enmienda (23: solo R2 y R4)
- [ ] (3) Refactor con tests verdes

## R13 — sin cambios de lógica, rutas ni contratos; build verde

- [ ] (1) Escribir test que falla para R13: confiar en el test congelado de dependencias (24 R11) y revisar `git diff --stat` contra la lista de archivos permitidos
- [ ] (2) Implementación mínima que lo pasa: ninguna; ejecutar `pnpm test` y `pnpm build` en `frontend/`
- [ ] (3) Refactor con tests verdes

## R14 — verificación en navegador

- [ ] (1) Escribir test que falla para R14: exigir que `progress/verify_redesign-theme-tokens.md` exista con sus 4 cabeceras
- [ ] (2) Implementación mínima que lo pasa: escribir el archivo con `getComputedStyle`, capturas de badges e inverso en ambos temas, y pedir el veredicto humano
- [ ] (3) Refactor con tests verdes
