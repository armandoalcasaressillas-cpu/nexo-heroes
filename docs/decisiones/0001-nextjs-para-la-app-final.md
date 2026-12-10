# ADR 0001 · Next.js (App Router) para la aplicación final

- **Estado:** aceptada
- **Fecha:** 2026-12-10
- **Contexto del paso:** 15 · Meta-frameworks

## Contexto

NEXO necesita: varias rutas que se puedan abrir y recargar directamente (`/catalogo`, `/heroes/[id]`,
`/formacion/[id]`, `/equipos`, `/ingresar`, `/coordinacion`), páginas informativas que conviene generar
de forma estática, un catálogo que debe llegar con contenido en el HTML, y zonas interactivas
(formación, sesión) que viven en el navegador. El backend lo pone la docente: la app solo consume la API.

## Opciones consideradas

| Criterio                           | Vite + React (SPA, como `labs/vite`)                          | Next.js App Router                                                             |
| ---------------------------------- | ------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| Rutas                              | Hay que agregar React Router y configurarlo a mano            | Carpetas en `app/` = rutas; `[id]` = ruta dinámica                             |
| Recargar `/heroes/3` en producción | El hosting debe redirigir todo a `index.html`                 | Funciona: el servidor genera esa ruta                                          |
| HTML inicial                       | `<div id="root">` vacío; todo se dibuja en el navegador (CSR) | Llega con contenido (SSR/SSG) y luego se hidrata                               |
| Carga y errores                    | `useEffect` + estados propios en cada pantalla                | `loading.tsx`, `error.tsx` y `not-found.tsx` por segmento                      |
| Mezclar servidor y cliente         | Todo es cliente                                               | Componentes de servidor por defecto; `"use client"` solo donde hay interacción |
| Despliegue                         | Cualquier hosting estático                                    | Vercel o un servidor Node (SSR)                                                |
| Complejidad                        | Menor; build muy rápido                                       | Mayor: hay que entender qué corre en servidor y qué en cliente                 |

## Decisión

Usar **Next.js con App Router** en `apps/web`. El laboratorio Vite se conserva para experimentar
con componentes y lógica de `packages/dominio`, que ambos comparten.

## Consecuencias

- Las rutas directas y la recarga funcionan sin configurar el hosting.
- El catálogo se pide en el servidor: el HTML ya trae los 18 nombres (bueno para carga inicial y SEO).
- Hay que marcar con `"use client"` los componentes con estado o eventos (cabecera, filtros, contexts),
  y no usar `window`/`localStorage` en componentes de servidor.
- El token de sesión vive solo en el cliente (Context), nunca en componentes de servidor ni en el HTML.
- El despliegue necesita Vercel o Node, no un hosting estático simple.
