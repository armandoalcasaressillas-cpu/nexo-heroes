# Performance de NEXO

## Qué se puede medir

No hay datos de campo (la app no está publicada con usuarios reales), así que **LCP, INP y CLS de campo no existen**
todavía. Lo que hay son mediciones de **laboratorio**: Lighthouse en el navegador propio y la pestaña Network.
Limitaciones del laboratorio: una sola máquina y red, sin interacciones reales (INP se aproxima con TBT),
y los resultados varían entre ejecuciones; por eso se repite tres veces en las mismas condiciones.

## Deduplicación del catálogo (paso 25)

`apps/web/lib/cacheCatalogo.ts` → `crearCacheCatalogo(cargar)`, usado en `components/HeroesPaginados.tsx`
(una caché por página y botón **Actualizar** que invalida).

Recorrido medido en `/formacion/1`: página 1 → 2 → 1 → 2 (con `performance.getEntriesByType("resource")`).

|                        | Peticiones a `/heroes?pagina` | Detalle                                                                              |
| ---------------------- | ----------------------------- | ------------------------------------------------------------------------------------ |
| Antes (sin caché)      | 4                             | una por cada cambio de página                                                        |
| Después (con caché)    | **2**                         | `pagina=1` (656 ms) y `pagina=2` (293 ms); volver a una página ya vista no pide nada |
| Después + «Actualizar» | +1                            | invalida y vuelve a pedir la página actual                                           |

## Otras decisiones medidas

- **Bundle del laboratorio:** 142 kB → 229 kB (47 → 72 kB gzip) al añadir Zod (paso 3).
- **Lazy loading / división de código:** el fixture inválido se carga con `import()` y sale como chunk aparte
  (`catalogo-invalido-….js`, 0.24 kB); no pesa en la carga normal.
- **Renderizado en servidor:** `/catalogo` y `/heroes/[id]` llegan con el contenido en el HTML (ver `docs/rendering.md`),
  así el contenido principal no espera al JavaScript del cliente.
- **WASM:** 57 bytes; la interfaz muestra su tiempo de carga (paso 24).

## Lighthouse (laboratorio, `npm run build && npm start`, ventana privada, modo móvil)

| Ejecución | Performance | LCP | TBT | CLS |
| --------- | ----------- | --- | --- | --- |
| 1         |             |     |     |     |
| 2         |             |     |     |     |
| 3         |             |     |     |     |

Pendiente: completar la tabla y optimizar los retratos (hoy son imágenes de fondo del atlas; migrar a `next/image`).
