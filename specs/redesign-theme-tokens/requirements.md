---
feature: "redesign-theme-tokens"
status: approved       # draft | approved
tags: [harness, spec, frontend, design-system, tokens, dark-mode, redesign]
---

# Requisitos — [[redesign-theme-tokens]]

> Notación EARS. Cada requisito tiene id único R<n>, inmutable una vez aprobado.
> Ver [[design]] para las decisiones técnicas y [[../../docs/architecture|architecture]]
> para las reglas de arquitectura que la implementación debe respetar.

Origen: feature 46 de `feature_list.json` (P2, depende de 23 y 24). Referencia
visual: `docs/design/redesign-2026.md` (tokens de modo claro y pares de estado) y
los mockups `docs/design/redesign-2026/*.html` (solo markup y estilos; sus datos
son ficticios y no son requisitos). El rediseño **no define modo oscuro**: los
valores de `.dark` de esta spec son una propuesta propia. Están verificados
numéricamente y quedan sujetos a la verificación en navegador de R14.

## Relación con las features 23 y 24 (`done`)

Esta feature reutiliza los tokens semánticos de `frontend/src/styles.css`.
**No crea un segundo archivo ni un segundo juego de tokens**: cambia valores,
añade un número pequeño de roles nuevos y conserva todos los invariantes de
la 24.

| Requisito previo | Qué le pasa aquí |
|---|---|
| 23 R2 (valores literales de `:root`, "paleta navy") | **Enmendado**: los literales pasan a los de R1. Fila de enmienda según R12. |
| 23 R4 (literales `LIGHT_FOREGROUNDS` de los 8 estados) | **Enmendado**: pasan a los de R2. Se mantienen la estructura y el test de las 32 variables. |
| 23 R6 (`--radius: 0.375rem`, `--radius-card: 0.625rem`, `--radius-badge: 0.25rem`) | **Vigente sin cambios** (decisión D2). R9 solo añade radios nuevos; cambiar los existentes corresponde a las features 47–49. |
| 23 R3, R5 y el par compuesto de `--destructive`; R7–R14 | **Vigentes sin relajarse.** R5 de esta spec añade pares. |
| 24 R1–R11 (techo `s ≤ 0.2126`, suelo del 85%, alias de `--ring`, primario claro en dark, gamut, contraste del primario dark, verde en dos papeles, R8 sin literales nuevos, R9, R10, R11) | **Vigentes y sin cambios.** R6 de esta spec los exige en verde. El techo `0.2126` sigue congelado como constante, aunque `--primary` deja de ser navy. |

**Definiciones usadas en toda la spec.**

- **Saturación**: para un token `oklch(L C H)` con `L > 0`, `s = C / L`. Es la misma
  definición que usa la 24.
- **Contraste**: ratio WCAG 2.1 calculado como ya lo hace
  `frontend/src/styles.tokens.test.ts`, es decir oklch → sRGB lineal → luminancia
  relativa. No usa dependencias.
- **Token neutro**: todo token de color cuyo nombre no empiece por `--status-`,
  `--destructive`, `--accent-action`, `--inverse-positive` ni `--inverse-negative`.

## Tabla normativa de valores

Esta tabla es la fuente de los valores para `styles.css` y `MASTER.md`. Las
columnas oklch son las que se escriben en el CSS. Las columnas hex son la
referencia del rediseño en claro y la equivalencia aproximada en oscuro.

### Tokens semánticos existentes y roles nuevos

| Token | Claro (hex) | `:root` | Oscuro (≈hex) | `.dark` |
|---|---|---|---|---|
| `--canvas` *(nuevo)* | `#E6E6E4` | `oklch(0.9244 0.0027 106.45)` | `#0B0B0B` | `oklch(0.1496 0 0)` |
| `--background` | `#F6F6F5` | `oklch(0.9729 0.0013 106.42)` | `#121211` | `oklch(0.1818 0.0020 106.60)` |
| `--foreground` | `#141414` | `oklch(0.1913 0 0)` | `#F2F2F0` | `oklch(0.9606 0.0027 106.45)` |
| `--card` | `#FFFFFF` | `oklch(1 0 0)` | `#1C1C1B` | `oklch(0.2261 0.0019 106.55)` |
| `--card-foreground` | `#141414` | `oklch(0.1913 0 0)` | `#F2F2F0` | `oklch(0.9606 0.0027 106.45)` |
| `--popover` | `#FFFFFF` | `oklch(1 0 0)` | `#1C1C1B` | `oklch(0.2261 0.0019 106.55)` |
| `--popover-foreground` | `#141414` | `oklch(0.1913 0 0)` | `#F2F2F0` | `oklch(0.9606 0.0027 106.45)` |
| `--primary` | `#141414` | `oklch(0.1913 0 0)` | `#F2F2F0` | `oklch(0.9606 0.0027 106.45)` |
| `--primary-foreground` | `#FFFFFF` | `oklch(1 0 0)` | `#141414` | `oklch(0.1913 0 0)` |
| `--secondary` | `#F6F6F5` | `oklch(0.9729 0.0013 106.42)` | `#242423` | `oklch(0.2599 0.0018 106.53)` |
| `--secondary-foreground` | `#141414` | `oklch(0.1913 0 0)` | `#F2F2F0` | `oklch(0.9606 0.0027 106.45)` |
| `--muted` | `#F6F6F5` | `oklch(0.9729 0.0013 106.42)` | `#242423` | `oklch(0.2599 0.0018 106.53)` |
| `--muted-foreground` | `#6B6B69` | `oklch(0.5272 0.0031 106.50)` | `#A3A3A0` | `oklch(0.7146 0.0043 106.51)` |
| `--accent` | `#E9E9E6` | `oklch(0.9332 0.0040 106.48)` | `#2B2B2A` | `oklch(0.2887 0.0018 106.51)` |
| `--accent-foreground` | `#141414` | `oklch(0.1913 0 0)` | `#F2F2F0` | `oklch(0.9606 0.0027 106.45)` |
| `--accent-action` | `#1A6638` | `oklch(0.4526 0.1042 152.37)` | `#58D484` | `oklch(0.7800 0.1600 152.37)` |
| `--accent-action-foreground` | `#FFFFFF` | `oklch(1 0 0)` | `#141414` | `oklch(0.1913 0 0)` |
| `--destructive` | `#AE231B` | `oklch(0.4894 0.1760 28.84)` | `#FF8A80` | `oklch(0.7594 0.1435 26.08)` |
| `--border` | `#ECECE9` | `oklch(0.9422 0.0040 106.48)` | `#2E2E2D` | `oklch(0.3008 0.0018 106.51)` |
| `--input` | `#8A8A87` | `oklch(0.6325 0.0044 106.53)` | `#767674` | `oklch(0.5652 0.0030 106.50)` |
| `--ring` | `#141414` | `oklch(0.1913 0 0)` | `#F2F2F0` | `oklch(0.9606 0.0027 106.45)` |
| `--sidebar` | `#F6F6F5` | `oklch(0.9729 0.0013 106.42)` | `#121211` | `oklch(0.1818 0.0020 106.60)` |
| `--sidebar-foreground` | `#141414` | `oklch(0.1913 0 0)` | `#F2F2F0` | `oklch(0.9606 0.0027 106.45)` |
| `--sidebar-primary` | `#141414` | `oklch(0.1913 0 0)` | `#F2F2F0` | `oklch(0.9606 0.0027 106.45)` |
| `--sidebar-primary-foreground` | `#FFFFFF` | `oklch(1 0 0)` | `#141414` | `oklch(0.1913 0 0)` |
| `--sidebar-accent` | `#E9E9E6` | `oklch(0.9332 0.0040 106.48)` | `#2B2B2A` | `oklch(0.2887 0.0018 106.51)` |
| `--sidebar-accent-foreground` | `#141414` | `oklch(0.1913 0 0)` | `#F2F2F0` | `oklch(0.9606 0.0027 106.45)` |
| `--sidebar-border` | `#ECECE9` | `oklch(0.9422 0.0040 106.48)` | `#2E2E2D` | `oklch(0.3008 0.0018 106.51)` |
| `--sidebar-ring` | `#141414` | `oklch(0.1913 0 0)` | `#F2F2F0` | `oklch(0.9606 0.0027 106.45)` |
| `--inverse` *(nuevo)* | `#1A1A1A` | `oklch(0.2178 0 0)` | `#262625` | `oklch(0.2682 0.0018 106.52)` |
| `--inverse-foreground` *(nuevo)* | `#FFFFFF` | `oklch(1 0 0)` | `#F2F2F0` | `oklch(0.9606 0.0027 106.45)` |
| `--inverse-muted-foreground` *(nuevo)* | `#A9A9A6` | `oklch(0.7339 0.0043 106.50)` | `#A9A9A6` | `oklch(0.7339 0.0043 106.50)` |
| `--inverse-tile` *(nuevo)* | `#242424` | `oklch(0.2603 0 0)` | `#30302E` | `oklch(0.3085 0.0035 106.60)` |
| `--inverse-border` *(nuevo)* | `#333332` | `oklch(0.3207 0.0017 106.50)` | `#3D3D3B` | `oklch(0.3593 0.0034 106.57)` |
| `--inverse-positive` *(nuevo)* | `#5BD48A` | `oklch(0.7823 0.1524 153.91)` | `#5BD48A` | `oklch(0.7823 0.1524 153.91)` |
| `--inverse-negative` *(nuevo)* | `#FF8A80` | `oklch(0.7594 0.1435 26.08)` | `#FF8A80` | `oklch(0.7594 0.1435 26.08)` |

`--chart-1..5` no cambian: ya son acromáticos y cumplen la regla monocroma de R7.

`--input` no toma el `#E6E6E3` del rediseño, que da 1.25:1 sobre blanco. Por la
decisión D6 se usa el mismo gris cálido (hue ≈106.5), oscurecido hasta superar
3:1 sobre todas las superficies donde se apoya un control:

| `--input` sobre | Claro (`#8A8A87`) | Oscuro (`#767674`) |
|---|---|---|
| `--card` / `--popover` | 3.46 | 3.75 |
| `--background` / `--sidebar` | 3.20 | 4.12 |
| `--secondary` / `--muted` | 3.20 | 3.41 |

### Pares de estado de ODC

El mapeo etiqueta → token es el de `statusLabel` en `frontend/src/lib/odc.ts` y
el de `docs/design/redesign-2026.md`. La columna de contraste muestra el valor
calculado; el umbral exigido es 4.5:1.

| Estado (etiqueta) | Token | `:root` texto (hex) | `:root` superficie (hex) | Contraste claro | `.dark` texto | `.dark` superficie | Contraste oscuro |
|---|---|---|---|---|---|---|---|
| Borrador | `draft` | `oklch(0.4084 0.0033 106.54)` (`#4A4A48`) | `oklch(0.9516 0.0027 106.45)` (`#EFEFED`) | 7.72 | `oklch(0.8200 0.0040 106.54)` | `oklch(0.2900 0.0040 106.54)` | 8.08 |
| Pendiente de Administración | `pending` | `oklch(0.4611 0.1096 58.64)` (`#844600`) | `oklch(0.9610 0.0343 78.68)` (`#FFF0D9`) | 6.55 | `oklch(0.8200 0.1100 58.64)` | `oklch(0.2900 0.0500 58.64)` | 7.98 |
| Presupuesto aprobado | `budget` | `oklch(0.4259 0.1570 265.42)` (`#2445A3`) | `oklch(0.9435 0.0267 269.67)` (`#E5ECFF`) | 7.24 | `oklch(0.8200 0.0890 265.42)` | `oklch(0.2900 0.0500 265.42)` | 8.08 |
| Lista para comprar | `approved` | `oklch(0.4315 0.1822 283.64)` (`#4A35AE`) | `oklch(0.9410 0.0310 293.78)` (`#ECE8FF`) | 7.28 | `oklch(0.8200 0.0930 283.64)` | `oklch(0.2900 0.0500 283.64)` | 8.03 |
| Pago registrado | `paid` | `oklch(0.4300 0.0739 224.58)` (`#13586E`) | `oklch(0.9490 0.0198 212.54)` (`#E0F2F6`) | 6.87 | `oklch(0.8200 0.0740 224.58)` | `oklch(0.2900 0.0500 224.58)` | 8.14 |
| Pendiente de factura | `evidence` | `oklch(0.4599 0.1354 41.34)` (`#933608`) | `oklch(0.9452 0.0288 60.77)` (`#FCE9DA`) | 6.42 | `oklch(0.8200 0.1050 41.34)` | `oklch(0.2900 0.0500 41.34)` | 7.95 |
| Completada | `done` | `oklch(0.4526 0.1042 152.37)` (`#1A6638`) | `oklch(0.9472 0.0257 154.47)` (`#E1F3E6`) | 6.05 | `oklch(0.8200 0.1040 152.37)` | `oklch(0.2900 0.0500 152.37)` | 8.25 |
| Rechazada | `rejected` | `oklch(0.4894 0.1760 28.84)` (`#AE231B`) | `oklch(0.9427 0.0256 26.53)` (`#FDE6E3`) | 5.76 | `oklch(0.8200 0.1010 28.84)` | `oklch(0.2900 0.0500 28.84)` | 7.93 |

Notas de la tabla:

- `#ECE8FF` se convierte a `C = 0.0311`. Se escribe `0.0310` porque, redondeado
  a 4 decimales, `0.0311` cae fuera del gamut sRGB por encima de la tolerancia
  `1e-4` de la R5 de la 24.
- Regla del modo oscuro para estados: el texto va a `L = 0.82` y la superficie a
  `L = 0.29`, con el **hue del texto claro** en ambos. El chroma del texto es el
  del texto claro o el máximo que admite sRGB a `L = 0.82`, el menor de los dos.
  El de la superficie es `0.05` (`0.004` en `draft`, que es neutro).

## Requisitos funcionales

- **R1** (valores claros de los tokens semánticos existentes): WHEN se audita
  `frontend/src/styles.css`, THE SYSTEM SHALL declarar en `:root` cada token
  semántico existente de la tabla normativa, todos menos los marcados *(nuevo)*,
  con exactamente el valor de su columna `:root`. `frontend/src/styles.tokens.test.ts`
  SHALL afirmarlo sustituyendo la tabla literal `MASTER` del describe "R2" de la
  23 por estos valores. Siguen vigentes "`--background` y `--card` son distintos"
  y "`--accent-action` es el mismo verde que `--status-done` en tema claro".

- **R2** (pares de estado en claro): WHEN se audita `styles.css`, THE SYSTEM SHALL
  declarar en `:root` los 16 tokens `--status-<estado>` y `--status-<estado>-surface`
  con los valores `:root` de la tabla de pares de estado. El test SHALL afirmar los
  8 textos (sustituyendo `LIGHT_FOREGROUNDS`) y las 8 superficies. Los nombres de
  token y las clases `bg-status-<estado>-surface text-status-<estado>` que consume
  `frontend/src/components/odc/odc-status-badge.tsx` SHALL NOT cambiar.

- **R3** (roles nuevos sin segunda fuente de verdad): WHEN se audita `styles.css`,
  THE SYSTEM SHALL declarar `--canvas`, `--inverse`, `--inverse-foreground`,
  `--inverse-muted-foreground`, `--inverse-tile`, `--inverse-border`,
  `--inverse-positive` e `--inverse-negative` **a la vez** en `:root` y en `.dark`,
  con los valores de la tabla normativa. THE SYSTEM SHALL exponer cada uno en
  `@theme inline` como `--color-<token>: var(--<token>)`. Ningún otro archivo de
  `frontend/src/` SHALL declarar una custom property `--background`, `--primary`,
  `--status-*`, `--canvas` ni `--inverse*`. Lo comprueba un test que recorre
  `srcFiles()`.

- **R4** (modo oscuro definido): WHILE `.dark` está activo, THE SYSTEM SHALL
  declarar en `.dark` cada token de la tabla normativa, incluidos los 16 de estado,
  con el valor de su columna `.dark`. Como la R8 de la 24 prohíbe literales oklch
  que no sean de `:root` en el test, la verificación automática SHALL hacerse por
  invariantes:
  - (a) Orden de lightness en `.dark`: `--canvas` < `--background` < `--card` <
    `--secondary` < `--accent` < `--border` < `--input`, y además `--card` <
    `--inverse` < `--inverse-tile` < `--inverse-border`.
  - (b) Cada `.dark --status-<estado>` tiene `L = 0.82`, cada
    `.dark --status-<estado>-surface` tiene `L = 0.29`, y ambos tienen el mismo hue
    que `:root --status-<estado>`.
  - (c) `.dark --primary`, `.dark --ring`, `.dark --sidebar-primary` y
    `.dark --sidebar-ring` valen lo mismo que `.dark --foreground`.

  El reviewer SHALL contrastar los valores literales de `.dark` contra la tabla
  normativa al revisar el diff.

- **R5** (contraste ≥ 4.5:1 en ambos temas): WHEN se audita `styles.css`, THE
  SYSTEM SHALL alcanzar un contraste ≥ 4.5:1, en `:root` y en `.dark`, en cada
  uno de estos pares (texto / fondo):
  - Los 8 pares `--status-<estado>` / `--status-<estado>-surface`.
  - Los 5 pares de la R5 de la 23: `--foreground` sobre `--background` y sobre
    `--card`, `--muted-foreground` sobre `--card`, `--primary-foreground` sobre
    `--primary`, y `--accent-action-foreground` sobre `--accent-action`.
  - Pares nuevos: `--muted-foreground` sobre `--background` y sobre `--muted`;
    `--accent-foreground` sobre `--accent`; `--sidebar-foreground` sobre
    `--sidebar`; `--sidebar-accent-foreground` sobre `--sidebar-accent`;
    `--destructive` sobre `--card` y sobre `--background`.
  - Los 8 pares de `--inverse-foreground`, `--inverse-muted-foreground`,
    `--inverse-positive` e `--inverse-negative`, cada uno sobre `--inverse` y
    sobre `--inverse-tile`.

  También SHALL seguir ≥ 4.5:1 los dos pares compuestos de `--destructive`: sobre
  `--destructive/10` en dark, y sobre `--destructive/3` en ambos temas.

  Además THE SYSTEM SHALL alcanzar ≥ 3:1 (contraste no textual de WCAG 1.4.11),
  en `:root` y en `.dark`, en estos pares:
  - `--ring` sobre `--background` y sobre `--card` (indicador de foco);
  - `--input` sobre `--card`, `--popover`, `--background`, `--sidebar`,
    `--secondary` y `--muted` (límite de controles, decisión D6). Este par se
    exige siempre, no solo bajo `prefers-contrast`.

- **R6** (invariantes de la 24 intactos): WHILE se ejecuta `pnpm test`, THE
  SYSTEM SHALL mantener en verde, sin modificar sus aserciones ni su constante
  `SATURATION_CEILING = 0.2126` ni su lista `CEILING_EXEMPT`, todos los tests de
  la 24 que hay en `styles.tokens.test.ts`:
  - el techo de saturación;
  - el suelo del 85% para `.dark --primary` y `--accent-action`;
  - `--ring`, `--sidebar-primary` y `--sidebar-ring` iguales a `--primary` en
    ambos temas;
  - `.dark --primary` con más lightness que `.dark --card` y que
    `.dark --primary-foreground`;
  - el gamut sRGB con tolerancia `1e-4`;
  - `.dark --primary` ≥ 4.5:1 sobre `.dark --background` y `.dark --card`;
  - `:root --accent-action === :root --status-done`, y el hue de
    `.dark --accent-action` y `.dark --status-done` igual al de `:root`;
  - R8 sin literales nuevos;
  - R9, R10 y R11.

  Los únicos cambios que esta feature hace en ese archivo son la sustitución de
  literales que piden R1 y R2, y los tests nuevos de R3–R5 y R7–R13.

- **R7** (regla monocroma): WHEN se audita `styles.css`, THE SYSTEM SHALL cumplir
  `s ≤ 0.02` en todo token neutro declarado como `oklch(...)`, tanto en `:root`
  como en `.dark`. Los tokens exentos son los que empiezan por `--status-`,
  `--destructive`, `--accent-action`, `--inverse-positive` e `--inverse-negative`.
  El color queda reservado a estados y señales, como fija `redesign-2026.md`
  §"Dirección visual".

- **R8** (`color-scheme` y contraste reforzado): WHEN se audita `styles.css`, THE
  SYSTEM SHALL cumplir:
  - (a) `:root` declara `color-scheme: light` y `.dark` declara
    `color-scheme: dark`. Así los controles nativos y las barras de scroll siguen
    al tema aunque falte el estilo inline que pone `themeInitScript`.
  - (b) *Mejora adicional*: existe un bloque `@media (prefers-contrast: more)`
    que redeclara `--border` y `--sidebar-border` con el valor de `--input` de su
    tema (`oklch(0.6325 0.0044 106.53)` en claro, `oklch(0.5652 0.0030 106.50)`
    en oscuro). Así los separadores decorativos también alcanzan ≥ 3:1 sobre
    `--card` y `--background` cuando el usuario pide más contraste. `--input` no
    se redeclara ahí porque ya cumple 3:1 siempre (R5). El test SHALL leer ese
    bloque por separado. Los bloques `:root` y `.dark` principales SHALL seguir
    siendo la primera aparición de su selector, para no romper el parser
    `ruleBody` existente.

- **R9** (radios nuevos como tokens, sin cambiar los existentes): WHEN se audita
  `styles.css`, THE SYSTEM SHALL declarar en `@theme inline` dos radios nuevos
  del rediseño, que generan `rounded-container` y `rounded-tile`:
  - `--radius-container: 1.5rem` (24px, contenedor principal);
  - `--radius-tile: 0.875rem` (14px, tiles internos).

  THE SYSTEM SHALL conservar sin cambios `--radius: 0.375rem`,
  `--radius-card: 0.625rem`, `--radius-badge: 0.25rem` y las fórmulas de
  `--radius-sm`, `--radius-md`, `--radius-lg` y `--radius-xl` (decisión D2). El
  test del describe "R6" de la 23 SHALL seguir en verde **sin modificarse**. Un
  test nuevo SHALL afirmar los dos valores nuevos.

- **R10** (sombras como tokens): WHEN se audita `styles.css`, THE SYSTEM SHALL
  declarar en `:root` `--elevation-block: 0 12px 30px rgb(0 0 0 / 0.12)` y
  `--elevation-mark: 0 4px 10px rgb(0 0 0 / 0.18)`. En `.dark` SHALL declarar
  `--elevation-block: 0 12px 30px rgb(0 0 0 / 0.4)` y
  `--elevation-mark: 0 4px 10px rgb(0 0 0 / 0.4)`. En `@theme inline` SHALL
  declarar `--shadow-block: var(--elevation-block)` y
  `--shadow-mark: var(--elevation-mark)`, que generan las utilidades
  `shadow-block` y `shadow-mark`. Las sombras de Tailwind que hoy usan las
  primitivas (`shadow-xs`, `shadow-md`, `shadow-xl`) SHALL NOT cambiar.

- **R11** (tipografía como tokens): WHEN se audita `styles.css`, THE SYSTEM SHALL
  conservar `--font-sans` con `'Inter Variable'` como primera familia (la R1 de la
  23 sigue vigente). SHALL declarar en `@theme inline` esta escala, con tamaño en
  `rem` y `--line-height` sin unidad:

  | Token | Tamaño | Line-height | Tracking | Peso | Uso |
  |---|---|---|---|---|---|
  | `--text-kpi` | `2rem` | `1.1` | `-0.02em` | `600` | Cifras hero |
  | `--text-display` | `1.75rem` | `1.15` | `-0.02em` | `600` | Título de página |
  | `--text-title` | `1rem` | `1.35` | `-0.01em` | `600` | Título de tarjeta |
  | `--text-body` | `0.875rem` | `1.5` | — | — | Cuerpo |
  | `--text-meta` | `0.75rem` | `1.4` | — | — | Metadatos |
  | `--text-label` | `0.6875rem` | `1.3` | `0.06em` | `500` | Etiqueta en mayúsculas |

  Tracking y peso se escriben como `--text-<rol>--letter-spacing` y
  `--text-<rol>--font-weight`. La utilidad nativa de Tailwind `tabular-nums`
  (`font-variant-numeric: tabular-nums`) SHALL ser el único mecanismo de cifras
  tabulares: `styles.css` SHALL NOT declarar un alias para ella. `MASTER.md` §2
  SHALL documentar que todo uso de `text-kpi` y todo importe, folio o fecha va con
  `tabular-nums` (regla Number-First).

- **R12** (fuente única documentada y enmiendas registradas): WHEN la feature se
  cierre, THE SYSTEM SHALL haber hecho lo siguiente:
  - (a) Actualizar `design-system/odc/MASTER.md`:
    - §1 con las tablas de esta spec (claro y oscuro, roles nuevos y pares de
      estado);
    - §2 con la escala de R11;
    - §9 sustituyendo la Two-Color Rule por la regla monocroma de R7 (tinta en
      lugar de navy, más los hues de estado y señales);
    - una subsección nueva, fuera de §4, que lista los tokens declarados para
      el rediseño y todavía sin uso: `--radius-container`, `--radius-tile` (R9),
      `shadow-block` y `shadow-mark` (R10).

    §4 (radios existentes y su justificación) SHALL NOT modificarse en esta
    feature (decisión D2).

    Cada hex de la columna "Claro" y de la tabla de estados SHALL aparecer en
    `MASTER.md`.
  - (b) Sincronizar `/DESIGN.md` con esos cambios.
  - (c) Añadir una fila que nombre `redesign-theme-tokens` en la tabla
    "Enmiendas posteriores a la aprobación" de
    `specs/ui-design-tokens/requirements.md` (solo sobre R2 y R4; su R6 no se
    enmienda) y de
    `specs/ui-dark-mode-chroma/requirements.md`. Si esa tabla no existe en la 24,
    se crea con el mismo formato. La fila registra que el suelo del 85% de R2 se
    vuelve trivial para `--primary` acromático y que el techo `0.2126` se conserva
    congelado.
  - (d) No tocar nada más de esos dos archivos de spec, incluidas sus casillas de
    aprobación.

  Un test SHALL leer ambos archivos y comprobar que la sección de enmiendas
  nombra `redesign-theme-tokens`, y SHALL comprobar que `MASTER.md` contiene los
  hex de R1 y R2.

- **R13** (sin cambios de lógica, rutas ni contratos): WHILE se implementa la
  feature, THE SYSTEM SHALL limitar los cambios a estos archivos:
  - `frontend/src/styles.css`;
  - `frontend/src/styles.tokens.test.ts`;
  - un test de guardarraíl nuevo o ampliado en `frontend/src/` si R3 lo necesita;
  - `design-system/odc/MASTER.md` y `/DESIGN.md`;
  - las filas de enmienda de R12;
  - `specs/redesign-theme-tokens/` y `progress/`.

  Ningún archivo de `frontend/src/components/`, `frontend/src/routes/`,
  `frontend/src/lib/` ni de `backend/` SHALL cambiar. SHALL NOT añadirse entradas
  a `dependencies` ni a `devDependencies` de `frontend/package.json`; lo
  garantiza el test congelado de la R11 de la 24. `pnpm test` y `pnpm build` en
  `frontend/` SHALL terminar en verde.

- **R14** (verificación en navegador): WHEN la feature se entregue al reviewer,
  THE SYSTEM SHALL incluir `progress/verify_redesign-theme-tokens.md` con estas
  cuatro secciones literales:
  - `## 1. getComputedStyle en los dos temas`
  - `## 2. Las 8 badges de estado en claro y oscuro`
  - `## 3. Superficie inversa y deltas en claro y oscuro`
  - `## 4. Veredicto humano`

  Un test SHALL comprobar que el archivo existe y contiene esas cuatro cabeceras.
  IF el archivo no existe, o su veredicto humano no es afirmativo, THEN el
  reviewer SHALL NOT aprobar el cierre, aunque `pnpm test` y `pnpm build` estén
  en verde.

## Fuera de alcance

- **Sidebar y barra superior** (logo, contador de "Mis tareas", búsqueda, punto de
  notificación, chip de usuario, regla `.odc-app-shell [data-slot='sidebar-inner']`)
  → feature 47 `redesign-layout-shell`.
- **Resumen ejecutivo / dashboard** (bloque hero de KPIs, barra apilada, gráfica
  de 12 meses, tooltip oscuro, proveedores) → feature 48.
- **Mis tareas y detalle de ODC** (franja oscura, filtros segmentados, stepper,
  partidas, historial) → feature 49.
- Aplicar los tokens nuevos (`--canvas`, `--inverse-*`, `shadow-block`,
  `shadow-mark`, `rounded-container`, `rounded-tile`, `text-*`) en cualquier
  componente. Esta feature solo los declara.
- Alturas de control de 40–44px, `text-wrap: balance` en encabezados y migrar
  los usos actuales de `tabular-nums`: todo es reestilado de componentes de las
  features 47–49.
- Cambiar los valores de `--radius`, `--radius-card` y `--radius-badge` (y por
  tanto `--radius-sm/md/lg/xl`) al redondeo del rediseño: controles de 10–12px,
  tarjetas de 22px y chips en píldora. Se difiere a las features 47–49 (decisión
  D2), que también enmendarán la R6 de la 23 y `MASTER.md` §4.
- Cambiar los valores de `--chart-1..5`.
- `<meta name="color-scheme">` y `<meta name="theme-color">` en
  `frontend/src/routes/__root.tsx` (decisión D5).
- `light-dark()`, `contrast-color()`, `font-size-adjust` y las container style
  queries: no son Baseline Widely available. Ver [[design]].
- Cualquier cambio de lógica de negocio, contratos de API, rutas o permisos por
  rol (regla 1 de las features `redesign-*`).

## Decisiones (resueltas por humano 2026-11-30)

Las preguntas abiertas P1–P8 del borrador se resolvieron así. Los requisitos de
arriba ya incorporan cada efecto.

- **D1 (P1). Enmiendas autorizadas.** R1 y R2 sustituyen los literales aprobados
  de la 23 (R2 y R4). R12 añade filas de enmienda en las specs 23 y 24 y
  reescribe `MASTER.md` §1, §2 y §9 y `/DESIGN.md`: la Two-Color Rule con navy
  pasa a monocromo con tinta. *Efecto*: R1, R2, R6 y R12.
- **D2 (P2). Radios existentes diferidos.** `--radius`, `--radius-card` y
  `--radius-badge` conservan sus valores. Esta feature solo añade
  `--radius-container` y `--radius-tile`. El redondeo del rediseño (controles
  de 10–12px, tarjetas de 22px, chips en píldora) se aplica en las features
  47–49. *Efecto*: R9 reescrito; la R6 de la 23 queda vigente sin enmienda;
  R12 no modifica `MASTER.md` §4 y documenta los tokens nuevos fuera de esa
  sección.
- **D3 (P3). `--accent-action` sigue verde.** Mantiene el verde de "Completada"
  (`#1A6638`), y la R7 de la 24 no se enmienda. El botón "Nueva orden" en tinta
  usa la variante `default` (`bg-primary`) en 47–49. *Efecto*: R1 y R6.
- **D4 (P4). Sin token propio para `#D23B2F`.** `--destructive` vale `#AE231B`,
  el mismo rojo que el texto de "Rechazada". El punto de notificación y la edad
  "> 10 días" usan `--destructive` sobre claro e `--inverse-negative` sobre
  bloques inversos. *Efecto*: R1 y R7.
- **D5 (P5). Meta `color-scheme` fuera de alcance.** No se toca `__root.tsx`.
  `color-scheme` se declara solo en CSS (R8a); `themeInitScript` ya lo fija
  inline antes del primer pintado. *Efecto*: R8a, R13 y "Fuera de alcance".
- **D6 (P6). `--input` ≥ 3:1 siempre.** El borde de los controles alcanza 3:1
  sobre las superficies donde se apoyan, en claro y en oscuro, sin depender de
  preferencias del usuario. Los valores elegidos son los grises cálidos más
  cercanos al rediseño que cumplen con margen: `#8A8A87` /
  `oklch(0.6325 0.0044 106.53)` en claro y `#767674` /
  `oklch(0.5652 0.0030 106.50)` en oscuro. *Efecto*: la tabla normativa, R5
  (pares `--input` ≥ 3:1 obligatorios) y R8b, que pasa a ser una mejora
  adicional para `--border` y `--sidebar-border` bajo
  `prefers-contrast: more`.
- **D7 (P7). Etiqueta del rediseño.** `--text-label` es 11px (`0.6875rem`), peso
  500, `0.06em`, en mayúsculas, y sustituye al 12px/600 de `MASTER.md` §2.
  *Efecto*: R11 y R12a.
- **D8 (P8). Modo oscuro propuesto aceptado.** Se aceptan los valores `.dark`
  de la tabla normativa: neutros cálidos con hue ≈106.5 y la superficie inversa
  elevada sobre la tarjeta con `--inverse-border`. Quedan sujetos al veredicto
  humano de la verificación en navegador. *Efecto*: R4 y R14.

## Aprobación

- [X] Aprobado por humano (fecha: 2026-11-30) ← gate obligatorio antes de implementar
