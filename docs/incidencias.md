# Registro de incidencias

| #   | Fecha      | Incidencia                                                | Causa                                                     | Solución                                                                                |
| --- | ---------- | --------------------------------------------------------- | --------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| 1   | 2026-12-09 | `Cannot find module '../../../packages/dominio/estado'`   | El archivo no se había guardado en la ruta correcta       | Crear `estado.ts` en `packages/dominio` y volver a ejecutar typecheck                   |
| 2   | 2026-12-10 | ESLint `react-hooks/set-state-in-effect` en `useCatalogo` | `setCatalogo(cargando())` dentro del cuerpo del efecto    | Mover el cambio a «cargando» al evento `reintentar()`                                   |
| 3   | 2026-12-10 | Advertencia de Fast Refresh en `EquipoContext.tsx`        | El archivo exportaba componente y hook                    | Separar `useEquipo` en `equipoContexto.ts`                                              |
| 4   | 2026-12-10 | `.env.example` no se subía en `apps/web`                  | El `.gitignore` de create-next-app ignora `.env*`         | Añadir `!.env.example`                                                                  |
| 5   | 2026-12-10 | `tsc` de la raíz fallaba por `process` en `tests/e2e`     | La prueba de Playwright usa tipos de Node                 | Excluir `tests/e2e` en `tsconfig.json`                                                  |
| 6   | 2026-12-10 | Commit `f989395` con mensaje equivocado                   | Se copió el mensaje del paso anterior                     | La evidencia 4.6 apunta a ese commit; no se reescribe historial publicado               |
| 7   | 2026-12-10 | Vercel: `NEXT_OUTPUT_DIR_MISSING`                         | El Install Command se escribió en Build Command           | Build Command por defecto e Install Command `npm install --prefix ../.. && npm install` |
| 8   | 2026-12-10 | Vercel no aceptaba `NEXT_PUBLIC_NEXO_API` como Secret     | Las variables con prefijo público se exponen al navegador | Recrearla como tipo Config (la URL de la API no es secreta)                             |

## Feedback y mejora

- **Feedback recibido:** probar la instalación desde cero con el README.
- **Mejora realizada:** se agregaron al README los pasos de `apps/web` (`cp .env.example .env.local`) y la prueba de autorización.
