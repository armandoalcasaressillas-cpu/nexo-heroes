# Arquitecturas de rendering en NEXO (`apps/web`)

Comprobación: `cd apps/web && npm run build`. En la tabla de rutas, `○` = estática (SSG) y `ƒ` = dinámica (SSR).
Para ver el HTML inicial: `npm start`, abrir la ruta y **Ver código fuente** (Ctrl + U), no el inspector.

| Ruta              | Estrategia                                                                                                             | Qué llega en el HTML                        | Qué JavaScript se hidrata                                                                                                                |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------- | ------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `/reto`           | **SSG** (`○`): sin datos dinámicos, se genera una vez en el build                                                      | Todo el texto de las reglas                 | Solo la cabecera y los proveedores del layout; la página no tiene JS propio                                                              |
| `/catalogo`       | **SSR** (`ƒ`): `cargarCatalogoServidor` usa `cache: "no-store"`, se ejecuta en cada visita                             | Los 18 nombres, roles y costes ya escritos  | `CatalogoCliente` (filtros con `useSearchParams`) + layout. `cargarCatalogoServidor`, Zod y `validarCatalogo` **no** viajan al navegador |
| `/heroes/[id]`    | **SSR** dinámico por id                                                                                                | Nombre, rol, coste y estadísticas del héroe | Solo el layout; el expediente es HTML puro                                                                                               |
| `/formacion/[id]` | **CSR** dentro de una página de servidor: el planificador (equipo, presupuesto, potencia) depende de clics del usuario | La estructura y los textos fijos            | El panel del equipo y su Context (`"use client"`), que se dibujan en el navegador                                                        |

## Composición con RSC

`app/catalogo/page.tsx` es un **componente de servidor** que hace el `fetch`, valida y pasa `heroes` como
**props serializadas** a `CatalogoCliente` (componente cliente). El límite `"use client"` marca dónde empieza
el JavaScript que se envía al navegador: todo lo que está por encima (la carga, la validación) se queda en el servidor.

## no-store frente a datos estáticos

- `cache: "no-store"` → SSR: datos frescos en cada visita, a cambio de una petición a la API por visita.
- Sin `no-store` ni APIs dinámicas → Next puede prerenderizar en el build (SSG): rapidísimo, pero los datos
  quedan congelados hasta el próximo build. Sirve para `/reto`, no para un catálogo que la API puede cambiar.
