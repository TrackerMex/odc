# Sesión activa

> Este archivo describe el estado de la sesión en curso.
> Al cerrar la sesión, mueve este contenido a progress/history.md y deja solo esta plantilla.

---

## Sesión activa

```
feature: redesign-theme-tokens
id: 46
inicio: 2026-11-30
rama: feat/odc-redesign (desde origin/main 5a557b5)
plan:
  - Instalar skill modern-web-guidance (.claude/skills/) y registrarla en AGENTS.md §2
  - Registrar el rediseño como 4 features separadas (46–49) en feature_list.json
  - spec_author escribe specs/redesign-theme-tokens/ usando modern-web-guidance
  - PARAR hasta aprobación humana de la spec
estado: pending → spec en curso
bloqueos: init.sh VERDE tras mover overrides a pnpm-workspace.yaml (ver progress/impl_pnpm12-overrides.md).
  Decidido A+B: pnpm-workspace.yaml versionados + --frozen-lockfile; init.sh re-verificado VERDE.
  Pendiente aprobación humana de specs/redesign-theme-tokens/requirements.md.
spec_author: done → specs/redesign-theme-tokens/ (spec_ready, esperando aprobación humana + P1–P8)
```

---

## Plantilla (sesión sin iniciar)

```
feature: —
inicio: —
agentes lanzados: —
estado: sin sesión activa
```

---

_Cuando inicies una sesión, reemplaza la plantilla con:_

```
feature: <nombre de la feature>
id: <id en feature_list.json>
inicio: <fecha y hora>
plan:
  - <paso 1>
  - <paso 2>
estado: pending / spec_ready / in_progress / done
bloqueos: —
spec_author: pendiente / en curso / done
implementer: pendiente / en curso / done
reviewer: pendiente / en curso / aprobado / rechazado
```
