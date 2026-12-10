# Demostración de cinco minutos

1. **(0:00–0:40) Qué es NEXO:** frontend Next.js que consume la API docente; estructura del repo (`apps/web`, `labs/vite`, `labs/signals`, `wasm`, `packages/dominio`, `tests`, `docs`).
2. **(0:40–1:40) Flujo obligatorio en vivo:** ingresar → `/catalogo` con filtros en la URL → expediente `/heroes/3` (recargar) → `/formacion/1`: briefing GraphQL, reclutar, errores de Zod por campo, guardar.
3. **(1:40–2:40) Persistencia y CRUD:** recargar, volver a ingresar, `/equipos`: editar (PATCH), asignar, intentar eliminar un equipo asignado (409), quitar asignación y eliminar (204).
4. **(2:40–3:20) Autorización:** `/coordinacion` con operador → «Acceso denegado» (403); salida de `scripts/probar-autorizacion.ts` (404 equipo ajeno, 401 token revocado).
5. **(3:20–4:10) Calidad:** `npm test` en verde, pipeline de CI, decisión de validar respuestas con type guard y de volver a consultar tras escribir.
6. **(4:10–5:00) Optimización y cierre:** caché (4 → 2 peticiones), WASM con fallback, signals frente a React; una mejora tras feedback (`docs/incidencias.md`) y lo que falta (tokens de diseño, Lighthouse).
