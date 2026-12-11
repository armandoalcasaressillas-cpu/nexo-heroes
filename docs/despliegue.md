# Despliegue de NEXO

Solo se publica el frontend (`apps/web`). La API, la base de datos y la autenticación del servidor son de la docente.

## Producción

- **URL (HTTPS):** https://nexo-heroes.vercel.app
- **Commit desplegado:** 6b5fbb6 (estado Ready en Vercel)

## Configuración en Vercel

| Opción                                                     | Valor                                                                                           |
| ---------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Root Directory                                             | `apps/web`                                                                                      |
| Framework                                                  | Next.js                                                                                         |
| Include files outside the root directory in the Build Step | Activado (usa `packages/dominio`)                                                               |
| Install Command (Override)                                 | `npm install --prefix ../.. && npm install`                                                     |
| Variable de entorno                                        | `NEXT_PUBLIC_NEXO_API` = `https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2` (no es secreta) |

No se configuran tokens, claves ni alias: la sesión se crea en el navegador de quien usa la app.

## Prueba de humo

```sh
npx tsx scripts/verificar.ts https://TU-APP.vercel.app
```

Resultado esperado: `{ lista: true, frontend: 200, api: 200 }`.

Resultado obtenido (2026-12-10): `/catalogo` 200, `/heroes/3` 200, `/formacion/1` 200 en https://nexo-heroes.vercel.app

Comprobación manual en ventana privada:

- [ ] `/heroes/3` y `/formacion/1` abiertas directamente y recargadas.
- [ ] Ingresar, crear un equipo, recargar, volver a ingresar y encontrarlo en `/equipos`.
- [ ] Editar y eliminar ese equipo.

## Rollback

En Vercel → **Deployments** → elegir el despliegue anterior que funcionaba → menú «…» → **Promote to Production**
(o **Instant Rollback**). La URL de producción pasa a servir esa versión sin volver a construir.

Ensayo:

- Fecha: (fecha)
- Desde el commit: (hash actual) → al commit: (hash anterior)
- Tiempo hasta que producción sirvió la versión anterior: (segundos)

## Relación con CI

El workflow `.github/workflows/ci.yml` corre en cada push. En Vercel → Settings → Git se puede exigir que los checks
pasen antes de promover a producción; mientras tanto, un push con CI en rojo no debe promoverse.
