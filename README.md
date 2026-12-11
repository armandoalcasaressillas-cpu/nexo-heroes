# NEXO · Central de héroes

Reto 04 del curso de Frontend (Universidad de Caldas). Frontend que consume la API docente
`/api/nexo/v2`: catálogo, registro e inicio de sesión, equipos y asignaciones (REST) y GraphQL.
El backend, la base de datos y la autenticación del servidor son de la docente.

- **Repositorio:** https://github.com/armandoalcasaressillas-cpu/nexo-heroes
- **Producción:** https://nexo-heroes.vercel.app
- **Evidencias:** [docs/evidencias.md](docs/evidencias.md)

## Estructura

| Carpeta                                    | Qué es                                                        |
| ------------------------------------------ | ------------------------------------------------------------- |
| `apps/web`                                 | App final Next.js (App Router)                                |
| `labs/vite`                                | Laboratorio React + Vite (pasos 1–14)                         |
| `packages/dominio`                         | Tipos y funciones compartidas por Vite y Next.js              |
| `tests`                                    | Pruebas Vitest (y `tests/e2e` con Playwright)                 |
| `scripts`                                  | Prueba de autorización contra la API real                     |
| `docs`                                     | Evidencias, decisiones, formatos, rendering, IA e instalación |
| `labs/signals`, `wasm`, `packages/estilos` | Pendientes (pasos 23, 24 y 30–36)                             |

## Instalación

Requisitos: Node 22.12 o superior y npm. Detalle en [docs/instalacion.md](docs/instalacion.md).

```sh
npm ci                      # raíz: laboratorio, dominio y pruebas
cd apps/web && npm ci       # app Next.js
cp .env.example .env.local  # URL de la API v2 (no es secreta)
```

## Scripts (raíz)

| Comando                                 | Qué hace                                  |
| --------------------------------------- | ----------------------------------------- |
| `npm run dev`                           | Laboratorio Vite en http://localhost:5173 |
| `npm run lint` / `npm run format:check` | ESLint / Prettier                         |
| `npm run typecheck`                     | TypeScript estricto                       |
| `npm test`                              | Vitest                                    |
| `npm run build`                         | Typecheck + build del laboratorio         |

En `apps/web`: `npm run dev` (http://localhost:3000), `npm run build`, `npm start`.

## Configuración de prueba sin credenciales públicas

- Crea una cuenta propia en `/ingresar` («Crear cuenta») con un alias y una clave exclusivos para el ejercicio.
- La cuenta coordinadora la habilita la docente a pedido; su alias y clave **no** están en el repositorio.
- Prueba de autorización (claves solo en la terminal):
  `NEXO_ALIAS=… NEXO_CLAVE=… NEXO_ALIAS2=… NEXO_CLAVE2=… npx tsx scripts/probar-autorizacion.ts`

## Decisiones

- [ADR 0001 · Next.js para la app final](docs/decisiones/0001-nextjs-para-la-app-final.md)
- [Rendering: qué llega al HTML](docs/rendering.md) · [Formatos de intercambio](docs/formatos.md) · [Uso de IA](docs/ia.md)

## Licencia de recursos

Arte de héroes y datos del catálogo: API docente, uso educativo en el reto NEXO.
