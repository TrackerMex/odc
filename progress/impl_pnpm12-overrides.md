# impl: pnpm12-overrides (mantenimiento de tooling, no es feature de feature_list.json)

Fecha: 2026-11-30 · Rama: `feat/odc-redesign` · Sin commit ni push (por instrucción).

## Resultado

`./init.sh` → **VERDE** (exit 0, "✅ Todo verde").

## Causa

1. pnpm local = **12.9.1** (instalación standalone en `%LOCALAPPDATA%\pnpm`, sin corepack).
   pnpm ≥ 11 ya no lee el campo `"pnpm"` de `package.json`
   (`[WARN] ... The following keys were ignored: "pnpm.overrides"` / `"pnpm.onlyBuiltDependencies"`).
2. `init.config.sh` instala con `pnpm install` **sin** `--frozen-lockfile`, así que pnpm 12,
   al no ver el override, reescribió en silencio `backend/pnpm-lock.yaml`: quitó
   `overrides: multer: ^2.4.0` y dejó a `@nestjs/platform-express` con multer@2.2.0
   (vulnerable) → 29 tests rojos de #34 (`odc-upload-dependencies.spec.ts`,
   `odc-multipart.http.spec.ts`).
3. Comprobado en copia temporal: con solo los archivos versionados, `pnpm install --frozen-lockfile`
   de pnpm 12 falla con `The current "overrides" configuration doesn't match the value found in the lockfile`;
   con el override en `pnpm-workspace.yaml`, pasa.

## Hallazgo importante (requiere decisión humana)

`backend/pnpm-workspace.yaml` y `frontend/pnpm-workspace.yaml` **no están versionados**:
están excluidos a propósito en `.git/info/exclude` (local de este clon):

```
# Local pnpm configuration; keep outside version control.
/backend/pnpm-workspace.yaml
/frontend/pnpm-workspace.yaml
```

Además, la spec `dev-startup-dependency-reuse` (worktree `.worktrees/quotation-*`, no fusionada)
exige en R7 que esos archivos locales "se conserven sin modificación ni se incorporen al cambio versionado".

Consecuencia: el arreglo funciona en **este** equipo, pero el override de seguridad para pnpm ≥ 11
vive en un archivo no versionado. Cualquier otro clon/CI con pnpm ≥ 11 volvería a reescribir el
lockfile con multer vulnerable. No modifiqué `.git/info/exclude` (configuración local del usuario
y decisión deliberada previa). Opciones para el humano/leader:

- **A (recomendada):** versionar ambos `pnpm-workspace.yaml` (quitar las 2 líneas de
  `.git/info/exclude` y `git add`), y ajustar R7 de `dev-startup-dependency-reuse` en consecuencia.
  Hoy su contenido es solo config de proyecto (allowBuilds + overrides), sin secretos.
- **B:** mantenerlos locales y endurecer `INSTALL_CMD` con `--frozen-lockfile` para que un pnpm sin
  override **falle en voz alta** en lugar de reescribir el lockfile (no lo cambié: fuera del alcance pedido).
- Ambas son compatibles; B es un buen guardarraíl aunque se elija A.

## Cambios archivo por archivo

| Archivo | Versionado | Cambio |
|---|---|---|
| `backend/pnpm-workspace.yaml` | No (info/exclude) | Añadido `overrides: { multer: ^2.4.0 }` con comentario; `allowBuilds` intacto (`bcrypt: false`, `unrs-resolver: false`). |
| `frontend/pnpm-workspace.yaml` | No (info/exclude) | `allowBuilds` añade `esbuild: true`, `lightningcss: true`; conserva `core-js: true`, `unrs-resolver: false`. |
| `.gitignore` (raíz) | Sí | Añadido `.pnpm-store/` (+ comentario), CRLF como el resto del archivo. |
| `backend/package.json`, `frontend/package.json` | Sí | **Sin cambios** (se conserva el campo `pnpm`, ver decisiones). |
| `backend/pnpm-lock.yaml` | Sí | Restaurado con `git checkout`; tras `pnpm install` con pnpm 12 **diff = 0** ("Lockfile is up to date, resolution step is skipped"). |
| `frontend/pnpm-lock.yaml` | Sí | **diff = 0**. |

No se tocó `src/`, tests, `AGENTS.md`, `feature_list.json`, `specs/`, ni los demás cambios del rediseño.

## Decisiones

1. **Conservar el campo `pnpm` en `package.json`.** Motivos: (a) `Dockerfile.dev` de backend y
   frontend usan `corepack prepare pnpm@10` (hoy resuelve 10.34.9), que sí lo lee; (b) es el único
   registro **versionado** del override mientras los `pnpm-workspace.yaml` sigan excluidos.
   Coste: pnpm 12 imprime un `[WARN]` inofensivo en cada install. Si se adopta la opción A, se puede
   retirar el campo y dejar `pnpm-workspace.yaml` como fuente única (pnpm 10.34.9 lee ambos).
   Los valores están duplicados a propósito; hay un comentario en el yaml para mantenerlos sincronizados.
2. **No fijar `packageManager`.** Corepack no se usa en este equipo (pnpm standalone 12.9.1), y en
   los contenedores un `packageManager: pnpm@12.9.1` haría que corepack descargara pnpm 12 ignorando el
   `pnpm@10` del Dockerfile: cambiaría el flujo Docker de desarrollo (fuera de alcance). La
   compatibilidad se resuelve poniendo la config donde la leen ambas versiones.
3. **Compatibilidad pnpm 10 verificada** (copia temporal, `npx pnpm@10` = 10.34.9):
   `install --frozen-lockfile --lockfile-only` pasa en backend y frontend con los nuevos yaml, y
   también en backend solo con el campo de `package.json`.
4. `esbuild` ya no está en el árbol de frontend (no aparece en el lockfile) y `lightningcss@1.32.0`
   no tiene script de install: las entradas `allowBuilds` preservan la intención original, sin efecto hoy.

## `backend/.pnpm-store/`

- Es un store de **pnpm 10** (`v10/`, 229 MB, ~23k archivos, fechado 2026-10-08), no de pnpm 12
  (el store local de pnpm 12 está en `%LOCALAPPDATA%\pnpm\store\v11`). También existe
  `frontend/.pnpm-store/v10` (vacío, mismo día).
- Origen: los contenedores de `docker-compose.yml` montan `./backend:/app` y `./frontend:/app` y corren
  pnpm@10; como el proyecto está en otro sistema de archivos que el home del contenedor, pnpm crea el
  store en la raíz del montaje → `/app/.pnpm-store` = `backend/.pnpm-store` en el host.
- Arreglo: `.pnpm-store/` en el `.gitignore` raíz (cubre ambos paquetes). No se borró nada.
- Recomendación (no aplicada): añadir `.pnpm-store` a `backend/.dockerignore` y `frontend/.dockerignore`
  para no copiar 229 MB al contexto de build en `COPY . .` (lo cubre también R7 de `dev-startup-dependency-reuse`).

## `pnpm why multer` (backend)

```
multer@2.4.0
├─┬ @nestjs/platform-express@11.1.28
│ ├─┬ @nestjs/core@11.1.28
│ │ ├── @nestjs/platform-express@11.1.28 [circular]
│ │ ├─┬ @nestjs/testing@11.1.28
│ │ │ └── backend@0.0.1 (devDependencies)
│ │ ├─┬ @nestjs/typeorm@11.0.3
│ │ │ └── backend@0.0.1 (dependencies)
│ │ └── backend@0.0.1 (dependencies)
│ ├── @nestjs/testing@11.1.28 [deduped]
│ └── backend@0.0.1 (dependencies)
└── backend@0.0.1 (dependencies)

Found 1 version of multer
```

(El `node_modules` anterior, generado con el lockfile roto, tenía multer 2.5.0 directo + 2.2.0 en Nest;
`pnpm install` lo sustituyó por 2.4.0 único, según el lockfile versionado.)

## `./init.sh` (resumen)

```
✅ node / pnpm disponibles · .env, DATABASE_URL, JWT_SECRET
[WARN] "pnpm" field ... ignored (backend: pnpm.overrides; frontend: pnpm.onlyBuiltDependencies)  ← esperado, ver decisión 1
✅ Dependencias instaladas
✅ Archivos del harness presentes · Sin features en progreso
✅ Build exitoso (backend nest build; frontend vite build)
Backend  Jest:   Test Suites 73 passed / 73 · Tests 880 passed / 880
Frontend Vitest: Test Files 39 passed / 39 · Tests 672 passed / 672
✅ Lint sin errores (eslint --fix no modificó archivos)
✅ Todo verde. Listo para trabajar.  (exit 0)
```

Los dos specs de #34 por separado: `Test Suites: 2 passed · Tests: 86 passed`.
Nota: no re-observé el estado rojo (el lockfile roto se restauró al empezar, como se pidió); el rojo
quedó reproducido indirectamente con el `--frozen-lockfile` fallido descrito en "Causa".

## Decisión humana (2026-11-30) y aplicación por el leader

- Elegidas **A + B**: se versionan `backend/pnpm-workspace.yaml` y `frontend/pnpm-workspace.yaml`
  (eliminadas sus 2 líneas de `.git/info/exclude`; copia previa en el scratchpad de la sesión) y
  `INSTALL_CMD` de `init.config.sh` usa `pnpm install --frozen-lockfile` en ambos paquetes.
- Verificación: `./init.sh` exit 0 — "Lockfile is up to date" en ambos; backend 880/880, frontend 672/672.
- Conflicto a resolver al fusionar `dev-startup-dependency-reuse` (rama/worktree no fusionada): su R7
  exige que esos archivos no se versionen; debe enmendarse para aceptar que contienen config de
  proyecto (overrides de seguridad + allowBuilds).
- Pendiente opcional: añadir `.pnpm-store` a `backend/.dockerignore` y `frontend/.dockerignore`.
