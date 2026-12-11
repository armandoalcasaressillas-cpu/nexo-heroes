# Evidencias de NEXO

Cada tema necesita implementación y prueba. Este archivo no es una calificación.

## Módulo 3 · Gestores de paquetes

Requisito: elegir un gestor, conservar un solo lockfile y documentar instalación reproducible con npm, pnpm y Yarn.
Archivo y símbolo: docs/instalacion.md (sección "Gestor elegido: npm"), package-lock.json, .gitignore
Prueba o captura: docs/capturas/3-5-terminal.png (npm ci + build) y docs/capturas/3-5-catalogo.png (18 héroes)
Qué aprendí: npm ci instala exactamente el lockfile y falla si no coincide con package.json. pnpm puede importar package-lock.json, pero Yarn 1 no lee el lockfile v3 de npm, así que mezclar gestores rompe la reproducibilidad.
Commit: https://github.com/armandoalcasaressillas-cpu/nexo-heroes/commit/15cf727

## Módulo 4 · Primer proyecto React y Vite

Requisito: laboratorio Vite ejecutable que consuma el catálogo y comparta tipos o componentes con la app Next.js; explicar las diferencias de build.

Archivo y símbolo: labs/vite/src/TarjetaHeroe.tsx (TarjetaHeroe, props heroe/onReclutar), labs/vite/src/App.tsx (App, estado seleccionado), packages/dominio/tipos.ts (Heroe, tipo compartido)

Prueba o captura:

![Héroe seleccionado](capturas/4-1-seleccion.png)

![npm run build](capturas/4-1-build.png)

Commit: https://github.com/armandoalcasaressillas-cpu/nexo-heroes/commit/2a5aa370dabb6276fe1e6dedae8b531deb417230

Qué aprendí: TarjetaHeroe recibe datos por props y avisa al padre con un callback; el estado queda en App. Con HMR, Vite reemplaza solo el módulo editado y conserva el estado. Diferencia de build: `vite build` genera un sitio estático (dist/index.html con `<div id="root"> `vacío + un bundle JS) y todo se renderiza en el navegador (CSR). `next build` genera .next/ con páginas prerenderizadas (SSG), rutas renderizadas en el servidor (SSR) y JS dividido por ruta; el HTML ya llega con contenido y luego se hidrata. Vite se sirve desde cualquier hosting estático; Next necesita un servidor Node para SSR.

Pendiente: importar Heroe desde packages/dominio en apps/web (paso 15) para demostrar el tipo compartido.

## Módulo 3 · TypeScript profundizado

**Requisito:** strict, estados de carga con unión discriminada, un genérico, un type guard y validación en ejecución sin usar any.

**Dónde:**

- `packages/dominio/estado.ts` → `EstadoCarga<T>`, `estaListo()`, `heroeSchema`, `validarCatalogo()`.
- `labs/vite/src/App.tsx` → `useState<EstadoCarga<Heroe[]>>` y `obtenerCatalogo()`.
- `labs/vite/src/fixtures/catalogo-invalido.json` → coste de Bruma como texto.
- `tsconfig.json` → `"strict": true`.

**Cómo se comprueba:**

![Catálogo válido](capturas/3-7-valido.png)

![Fixture rechazado](capturas/3-7-invalido.png)

![TypeScript exige comprobar el estado](capturas/3-7-typecheck.png)

**Decisión propia:** por qué el esquema usa `satisfies` para no duplicar el tipo sin control.

**Commit:** https://github.com/armandoalcasaressillas-cpu/nexo-heroes/commit/f28fb5c38e1271ea5c690429bf923dbf7376634d

## Módulo 3 · Funciones flecha y anónimas

**Requisito:** callbacks de filtros y eventos; explicar una decisión sobre this o cierre léxico con un ejemplo del proyecto.

**Dónde:**

- `packages/dominio/filtrar.ts` → `filtrarPorNombre`, `filtrarPorRol`, `crearFiltroNombre` (cierre léxico).
- `labs/vite/src/App.tsx` → `onChange={e => setBusqueda(e.target.value)}` y `onClick={() => setRol(opcion)}`.

**Cómo se comprueba:**

![Búsqueda BRUMA](capturas/3-2-busqueda.png)

![Filtro por rol](capturas/3-2-rol.png)

Editor del taller: los 3 casos en verde.

**Decisión propia:** (crearFiltroNombre normaliza el texto una sola vez y la flecha que devuelve lo recuerda por cierre léxico, en vez de normalizarlo de nuevo para cada héroe; y en los botones la flecha captura `opcion`, por eso cada uno filtra su propio rol sin usar this ni bind).

**Commit:** https://github.com/armandoalcasaressillas-cpu/nexo-heroes/commit/9ebedb0a7ddda56a42de478d9c23959a810152aa

## Módulo 3 · Recorrer arrays y objetos

**Requisito:** combinar map, filter, find, some/every y reduce para catálogo, requisitos y coste; recorrer las estadísticas de una ficha sin duplicar marcado.

**Dónde:**

- `packages/dominio/resumir.ts` → `costeTotal` (reduce), `potenciaTotal` (map + reduce), `rolesDe` (filter), `buscarHeroe` (find), `cumpleRequisitos` (every + some).
- `labs/vite/src/TarjetaHeroe.tsx` → `ESTADISTICAS.map(...)` dibuja las tres estadísticas con un solo bloque.
- `labs/vite/src/App.tsx` → `resumirEquipo(visibles)` en la línea de resumen.

**Cómo se comprueba:**

![Estadísticas y resumen](capturas/3-3-estadisticas.png)

![Resumen al filtrar](capturas/3-3-filtro.png)

Editor del taller: los 3 casos en verde.

**Decisión propia:** por qué se redondea la suma y no cada media, con el caso de Bruma y Eco: 77.33 + 68 = 145.33 → 145.

**Commit:**

## Módulo 3 · Spread y rest

**Requisito:** actualizar equipos sin mutar el estado y crear una función de agregación con rest, con una prueba que detecte una mutación accidental.

**Dónde:**

- `packages/dominio/reclutar.ts` → `reclutar` (spread), `retirar` (filter), `sumarCreditos(...costes)` (rest).
- `labs/vite/src/App.tsx` → `setEquipo(actual => reclutar(actual, h))` y `sumarCreditos(...equipo.map(h => h.coste))`.
- `tests/reclutar.test.ts` → caso «no muta el equipo original» con `Object.freeze`.

**Cómo se comprueba:**

![Equipo de 4](capturas/3-4-equipo.png)

![Prueba detecta push](capturas/3-4-test-rojo.png)

![Pruebas en verde](capturas/3-4-test-verde.png)

Editor del taller: los 3 casos en verde.

**Decisión propia:** por qué reclutar devuelve el mismo array cuando no hay cambio en vez de lanzar un error, o por qué usé la forma `setEquipo(actual => …)` en vez de `setEquipo(reclutar(equipo, h))`.

**Commit:** https://github.com/armandoalcasaressillas-cpu/nexo-heroes/commit/ddc122a7be9e4195725ede2bd5cdfddd73f59289

## Módulo 3 · JavaScript moderno

**Requisito:** módulos ES, destructuring, optional chaining, nullish coalescing y un import dinámico con propósito verificable.

**Dónde:**

- `packages/dominio/etiqueta.ts` → `etiquetaMision` (`?.`, `??`, destructuring) y `textoEtiqueta`.
- `packages/dominio/estado.ts` → `validarMisiones` (`misiones ?? []`).
- `labs/vite/src/App.tsx` → selector de misión, `misiones.map(({ id, nombre }) => …)` e `import("./fixtures/catalogo-invalido.json")` en `obtenerCatalogo`.

**Cómo se comprueba:**

![Sin misión / 100](capturas/3-6-sin-mision.png)

![Requisitos de la misión](capturas/3-6-requisitos.png)

![Chunk separado del import dinámico](capturas/3-6-import-dinamico.png)

Editor del taller: los 3 casos en verde.

**Decisión propia:** use ?? y no || porque un presupuesto 0 es válido; y el fixture va con import dinámico para que no pese en el bundle normal: solo se descarga al probar el caso inválido

**Commit:** https://github.com/armandoalcasaressillas-cpu/nexo-heroes/commit/c566fef95600501d6c7235a4b6d9ecb31d26df9b

## Módulo 3 · Funciones síncronas y asíncronas

**Requisito:** puntuación síncrona y carga asíncrona con Promise.all, AbortController, manejo de errores y reintento; demostrar una petición cancelada.

**Dónde:**

- `packages/dominio/resumir.ts` → `potenciaTotal` (síncrona).
- `packages/dominio/cargar.ts` → `cargarJSON` (response.ok + signal), `cargarPaginas` (Promise.all), `conReintento`.
- `labs/vite/src/App.tsx` → `obtenerCatalogo` (Promise.all de héroes y misiones), `controladorRef.current?.abort("usuario")` en el botón Cancelar.

**Cómo se comprueba:**

![Petición cancelada en Network](capturas/3-1-cancelada.png)

![Páginas en paralelo](capturas/3-1-paralelo.png)

Editor del taller: los 3 casos en verde.

**Decisión propia:** con Reintento no reintenta una cancelación porque si el usuario canceló, volver a pedir los datos sería ignorarlo; o por qué las páginas 2 y 3 van en paralelo y no una tras otra.

**Commit:** https://github.com/armandoalcasaressillas-cpu/nexo-heroes/commit/142049bdfffe7ccb803a95334dc0775f645420a9

## Módulo 4 · Hooks desde cero

**Requisito:** estado, efectos con limpieza, useReducer, Context y un hook propio; justificar cualquier memoización mediante medición.

**Dónde:**

- `labs/vite/src/useCatalogo.ts` → hook propio `useCatalogo(url)`: `useState`, `useEffect` con `return () => controller.abort()`, `reintentar`, `cancelar`.
- `labs/vite/src/Catalogo.tsx` → usa el hook; se desmonta con el botón «Ocultar catálogo» de `App.tsx`.
- (Paso 10) `useReducer` + Context para el equipo.

**Cómo se comprueba:**

![Cancelación al desmontar](capturas/4-2-desmontar.png)

![Reintento sin recargar](capturas/4-2-equipo-reintento.png)

![Equipo conservado](capturas/4-2-equipo-conservado.png)

**Decisión propia:** por qué el equipo vive en App y no en Catalogo, o por qué no usé useMemo.

**Commit:** https://github.com/armandoalcasaressillas-cpu/nexo-heroes/commit/1de6b07ae6b1c97f2f75ba5c014420466baaf42e

## Módulo 5 · Gestión de estado global

**Requisito:** gestionar el equipo con Context + reducer y separar estado remoto, local y URL; mantener consistencia al guardar, eliminar o recargar.

**Dónde:**

- `packages/dominio/equipoReducer.ts` → `equipoReducer` (añadir, retirar, vaciar sin mutar).
- `labs/vite/src/EquipoContext.tsx` → `EquipoProvider` (`useReducer`) y `useEquipo()`.
- `labs/vite/src/Catalogo.tsx` → `dispatch(...)` en las tarjetas; `equipo` derivado de `ids` + catálogo.
- Remoto: `useCatalogo`; local: Context; URL: paso 11.

**Cómo se comprueba:**

![Equipo con reducer](capturas/5-6-equipo.png)

![Equipo conservado al desmontar](capturas/5-6-conservado.png)

Editor del taller: los 3 casos en verde.

**Decisión propia:** guardo solo IDs y derivo los héroes del catálogo para no duplicar datos; así, si el catálogo se recarga, el equipo muestra los datos nuevos.

**Commit:** https://github.com/armandoalcasaressillas-cpu/nexo-heroes/commit/fce75f39fe51c429a95a0b8b300d2c11e39d37b7

## Módulo 5 · Formatos de intercambio

**Requisito:** JSON para recursos, URLSearchParams para filtros compartibles y FormData para un formulario; documentar cómo validar cada formato y sus límites.

**Dónde:**

- JSON: `packages/dominio/cargar.ts` (`cargarJSON`) y `estado.ts` (`catalogoSchema`, `validarMisiones`).
- URLSearchParams: `packages/dominio/filtros.ts` → `serializarFiltros`, `leerFiltros`; `labs/vite/src/Catalogo.tsx` → `useEffect` con `history.replaceState`.
- FormData: `labs/vite/src/Catalogo.tsx` → `guardarNombre`.
- Documentación: `docs/formatos.md`.

**Cómo se comprueba:**

![Filtros en la URL](capturas/5-5-url.png)

![FormData con validación](capturas/5-5-formdata.png)

Editor del taller: los 3 casos en verde.

**Decisión propia:** se usa replaceState y no pushState para no llenar el historial con una entrada por cada letra; o por qué leerFiltros descarta roles desconocidos.

**Commit:** https://github.com/armandoalcasaressillas-cpu/nexo-heroes/commit/6129f5044bf6923657259aa06d4e08c4fa629893

## Módulo 4 · Componentes UI modernos

**Requisito:** tokens y componentes reutilizables (tarjeta, filtros, formulario, aviso y diálogo); teclado, foco, contraste, estados vacíos y diseño a 360, 768 y 1440 px.

**Dónde:**

- `labs/vite/src/EstadoCatalogo.tsx` → `EstadoCatalogo` (status, alert, «Sin héroes», botones por héroe).
- `labs/vite/src/DemoEstados.tsx` → cambia las props para ver los cuatro estados.
- Tarjeta: `TarjetaHeroe.tsx`; filtros: `Catalogo.tsx`; formulario: «Nombre del equipo».
- Pendiente: tokens (pasos 30–36), diálogo (paso 22), contraste (paso 34), capturas a 360/768/1440.

**Cómo se comprueba:**

![Cuatro estados](capturas/4-6-lista.png)

![Selección con teclado](capturas/4-6-teclado.png)

Editor del taller: los 3 casos en verde.

**Decisión propia:** EstadoCatalogo no carga datos, solo los dibuja; por eso puedo probar los cuatro estados sin depender de la API

**Commit:** https://github.com/armandoalcasaressillas-cpu/nexo-heroes/commit/f9893955c8cf18275d3990e381c61c22349e0690

## Módulo 3 · Tooling y flujo de desarrollo

**Requisito:** lint, formato, alias, scripts y variables por ambiente; .env.example sin secretos y evidencia de revisión de un PR.

**Dónde:**

- `package.json` → scripts dev, build (typecheck && vite build), typecheck, lint, format, format:check, test.
- `eslint.config.js`, `.prettierrc.json`, `.prettierignore`.
- Alias: `tsconfig.json` (`paths`) y `labs/vite/vite.config.ts` (`resolve.alias`) → `@dominio/*`.
- Ambiente: `.env.example`, `.env.development`, `.env.production`; `VITE_AMBIENTE` en la cabecera de `App.tsx`.

**Cómo se comprueba:**

![Scripts en verde](capturas/3-8-scripts.png)

![Revisión de PR](capturas/3-8-pr.png) — PR: https://github.com/armandoalcasaressillas-cpu/nexo-heroes/commit/092aef123546172316cf7ce0e2d65fe6791581ba

**Decisión propia:** el lint marcó setState dentro del efecto; lo moví al evento de reintentar en vez de desactivar la regla, y separé useEquipo de EquipoContext.tsx para que Fast Refresh funcione.

**Commit:** https://github.com/armandoalcasaressillas-cpu/nexo-heroes/commit/c44eae4e7b5f441298ef21bcf29cb009b98b7b62

## Módulo 3 · Testing frontend

**Requisito:** probar reglas de equipos, componentes con errores/carga y un recorrido E2E de inicio de sesión, creación y persistencia, con un caso negativo de autorización.

**Dónde:**

- `tests/equipo.contrato.ts` → `probarReducer(reducer)` con copia del estado para detectar mutación.
- `tests/equipo.test.ts` → reglas de `equipoReducer` y seis reducers defectuosos que deben fallar.
- `tests/EstadoCatalogo.test.tsx` → carga (status), error (alert + Reintentar), vacío y selección.
- `vitest.config.ts` → entorno de pruebas.
- Pendiente: `tests/e2e/recorrido.spec.ts` (Playwright) y caso 401/403 (pasos 17–19).

**Cómo se comprueba:**

![24 pruebas en verde](capturas/3-9-tests.png)

![Las pruebas detectan un reducer roto](capturas/3-9-tests-rojo.png)

Editor del taller: los 3 casos en verde.

**Decisión propia:** comparo el estado con una copia tomada antes de llamar al reducer porque un reducer que hace push y devuelve una copia da el resultado correcto pero muta el original.

**Commit:** https://github.com/armandoalcasaressillas-cpu/nexo-heroes/commit/a51f7bde25b00ea5b06c6d43d39977fa5ac710b4

## Módulo 4 · Meta-frameworks

**Requisito:** construir la app final con Next.js y registrar una decisión de arquitectura comparándolo con otra opción; incluir rutas, layouts, error y loading.

**Dónde:**

- `apps/web/app/layout.tsx` (layout raíz con cabecera y proveedores).
- `apps/web/app/catalogo/page.tsx` (servidor) y `apps/web/app/heroes/[id]/page.tsx` (ruta dinámica, `notFound()`).
- `apps/web/app/loading.tsx`, `error.tsx`, `not-found.tsx`, `heroes/[id]/not-found.tsx`.
- `apps/web/components/EnlaceHeroe.tsx` → `rutaHeroe`, `EnlaceHeroe`.
- Decisión: `docs/decisiones/0001-nextjs-para-la-app-final.md`.

**Cómo se comprueba:**

![Expediente tras recargar](capturas/4-4-expediente.png)

Editor del taller: los 3 casos en verde.

**Decisión propia:** resumiendo el ADR: por qué Next.js y no Vite para la app final.

**Commit:** https://github.com/armandoalcasaressillas-cpu/nexo-heroes/commit/44f5698238f1668b736e2329647cb746d5976016

## Módulo 4 · Arquitecturas de rendering

**Requisito:** página SSG de información, catálogo SSR, composición con RSC y planificador CSR; documentar qué llega al HTML y qué JavaScript se hidrata.

**Dónde:**

- SSG: `apps/web/app/reto/page.tsx`.
- SSR: `apps/web/lib/catalogoServidor.ts` → `cargarCatalogoServidor` (`cache: "no-store"`), usado en `apps/web/app/catalogo/page.tsx`.
- RSC: `app/catalogo/page.tsx` (servidor) pasa `heroes` a `components/CatalogoCliente.tsx` (`"use client"`).
- CSR: `app/formacion/[id]/page.tsx` con el panel del equipo (se completa en los pasos 17–22).
- Documentación: `docs/rendering.md`.

**Cómo se comprueba:**

![Rutas estáticas y dinámicas en el build](capturas/4-3-build.png)

Editor del taller: los 3 casos en verde.

**Decisión propia:** Cargo el catálogo en el servidor con `no-store` porque así el HTML llega con los 18 héroes y la petición a la API no queda expuesta en el navegador; el filtro, en cambio, depende de lo que escribe el usuario, así que lo separé en un componente cliente que recibe los héroes como props. De esta forma `fetch`, Zod y la validación se quedan en el servidor y al navegador solo viaja el JavaScript de los filtros. La página de reglas no depende de datos, por eso la dejé estática: se genera una vez en el build y no hace peticiones.

**Commit:** https://github.com/armandoalcasaressillas-cpu/nexo-heroes/commit/8c3969004f6f591e60dd3d76b9d377a98de9d77d

## Módulo 5 · Servicios web

**Requisito:** obtenerHeroes(pagina), obtenerHeroe(id) y crearEquipo(token, datos) con GET /heroes?pagina, GET /heroes/{id} y POST /equipos; devolver los datos, controlar errores y conectar los métodos a tarjetas, detalle y formulario.

**Dónde:**

- `apps/web/lib/servicios.ts` → `obtenerHeroes`, `obtenerHeroe`, `crearEquipo` y `pedir` (errores con status y mensaje de la API).
- Tarjetas: `apps/web/components/HeroesPaginados.tsx` (página, anterior/siguiente, carga, error, reintento) y `TarjetaHeroe.tsx`.
- Detalle: `apps/web/app/heroes/[id]/page.tsx` (404 → not-found).
- Formulario: `apps/web/components/PanelEquipo.tsx` → `guardar` llama a `crearEquipo`.

**Cómo se comprueba:**

![Formación con paginación y error 401 al guardar sin sesión](capturas/5-1-formacion.png)

Editor del taller: los 3 casos en verde.

**Decisión propia:** Centralicé las peticiones en una función `pedir` que, cuando la respuesta no es exitosa, lee el mensaje que envía la API y lo lanza junto con el status; así la interfaz puede distinguir un 404 (mostrar «no encontrado»), un 401 (pedir inicio de sesión) y un fallo de red (sin status, ofrecer reintentar). La lista de la formación usa `obtenerHeroes` en el cliente porque el usuario cambia de página con botones, mientras que el expediente usa `obtenerHeroe` en el servidor para que el HTML llegue con los datos y la ruta funcione al recargarla.

**Commit:** https://github.com/armandoalcasaressillas-cpu/nexo-heroes/commit/c0a2f06b61533db1b81c995ec9fa379ea634106b

## Módulo 5 · REST API

**Requisito:** consumir páginas y detalle de héroes; crear, listar, consultar, editar y eliminar equipos y asignaciones con GET, POST, PUT o PATCH y DELETE; manejar 400, 401, 403, 404 y 409, y respuestas 204 sin cuerpo.

**Dónde:**

- `apps/web/lib/operaciones.ts` → los doce métodos y `pedir` (204 sin JSON, errores con status y mensaje).
- `apps/web/components/MisEquipos.tsx` → lista, Editar/Guardar cambios (PATCH), Usar formación actual (PUT), Eliminar (DELETE), Asignar (POST), Guardar asignación (PATCH o PUT), Ver (GET por id), Quitar asignación; `mensajeDeError` por status.
- Páginas y detalle de héroes: `apps/web/lib/servicios.ts` (paso 17).

**Cómo se comprueba:**

![CRUD de equipos y error 409](capturas/5-2-equipos.png)

Editor del taller: los 3 casos en verde.

**Decisión propia:** Después de cada creación, edición o borrado vuelvo a pedir la lista a la API en lugar de modificar la lista local, porque el servidor recalcula coste, potencia y roles y puede rechazar el cambio; así la pantalla siempre muestra lo que realmente quedó guardado, a cambio de una petición extra. Al editar una asignación uso PATCH cuando solo cambia la misión y PUT cuando cambia el equipo, para enviar únicamente lo necesario y reservar el reemplazo completo para cuando de verdad cambia el recurso.

**Commit:** https://github.com/armandoalcasaressillas-cpu/nexo-heroes/commit/0a00d4c5e33fc5d26b2f5827cbfe67b1734a114e

## Módulo 5 · Autenticación y autorización

**Requisito:** registrarUsuario, iniciarSesion, obtenerUsuarioActual y cerrarSesion con las rutas /auth; integrarlos con formularios y Context; comprobar carga, errores y cierre de sesión.

**Dónde:**

- `apps/web/lib/autenticacion.ts` → los cuatro métodos, tipos `Credenciales`, `Usuario`, `Sesion` y validación `esSesion`/`esUsuario`.
- `apps/web/context/sesion.tsx` → `SesionProveedor` (token en memoria, confirmación con /auth/me, 401 limpia la sesión, descarta respuestas de una sesión cerrada).
- `apps/web/components/FormularioAcceso.tsx` → Ingresar / Crear cuenta con carga y errores.
- `apps/web/components/Cabecera.tsx` → `salir()` con reintento si falla la red.
- `apps/web/components/FormularioMision.tsx` y `lib/misiones.ts` → 403 para operador.
- `scripts/probar-autorizacion.ts` → 403, 404 de equipo ajeno y 401 con token revocado.

**Cómo se comprueba:**

Editor del taller: los 3 casos en verde.

**Decisión propia:** El botón Salir solo limpia la sesión cuando la API confirma el cierre (204) o cuando el token ya no es válido (401); si la petición no llega por un fallo de red, mantengo la sesión y muestro «Reintentar salir», porque dar por cerrada una sesión cuyo token sigue activo en el servidor sería engañar al usuario. Además, el rol que muestra la interfaz se confirma con /auth/me y nunca se elige en el frontend: ocultar el enlace de coordinación es solo comodidad, y la prueba del script demuestra que la API responde 403 aunque un operador intente publicar.

**Commit:** https://github.com/armandoalcasaressillas-cpu/nexo-heroes/commit/d3c9b5a49ddd4a0424bd56ffc154ba94eb55122a

## Módulo 5 · Formularios complejos

**Requisito:** React Hook Form y Zod con campos dinámicos de integrantes, validación de presupuesto/roles y errores por campo; enviar los datos a la API docente y mostrar sus errores de validación.

**Dónde:**

- `apps/web/lib/formulario.ts` → `equipoSchema` (nombre recortado de 3 a 60; integrantes `number[]` de 2 a 4 enteros positivos sin repetir) y `leerFormulario(form)` con `FormData.getAll` y `safeParse`.
- `apps/web/lib/esquemaMision.ts` → `esquemaParaMision(heroes, mision)`: `superRefine` con presupuesto, roles requeridos y potencia de la misión.
- `apps/web/components/PanelEquipo.tsx` → `useForm` + `zodResolver(esquema)`; integrantes dinámicos desde el Context; errores junto a «Nombre del equipo» y a «Integrantes»; `handleSubmit` solo envía datos válidos a `crearEquipo`; errores de la API en `errors.root.servidor`.
- `tests/formulario.test.ts` → recorte, conversión de IDs y rechazos (límites, repetidos, no numéricos).

**Cómo se comprueba:**

![Errores por campo y reglas de la misión](capturas/5-7-errores.png)

Editor del taller: los 3 casos en verde.

**Decisión propia:** Separé el esquema en dos niveles: `equipoSchema` replica el contrato de la API (nombre e integrantes) y `esquemaParaMision` le agrega las reglas de la misión elegida con `superRefine`. Así el mismo esquema base sirve en `/equipos` y en cualquier misión, y los errores de presupuesto, roles o potencia aparecen junto a los integrantes antes de enviar, sin gastar una petición que la API rechazaría con 400. Los errores que sí llegan del servidor (401, 409, red) se muestran aparte, en `errors.root.servidor`, para no confundirlos con un campo mal escrito.

**Commit:** https://github.com/armandoalcasaressillas-cpu/nexo-heroes/commit/8a6729d0dffb7912e604329cc7595e8f4736658f

## Módulo 5 · APIs type-safe

**Requisito:** cliente HTTP tipado para guardar equipos; modelar entradas, respuestas y errores; validar respuestas con Zod o type guard; demostrar una entrada rechazada por la API.

**Dónde:**

- `apps/web/lib/respuestaEquipo.ts` → type guard `esEquipo` e `interpretarEquipo` (resultado discriminado `{ ok, equipo } | { ok, error }`).
- `apps/web/components/PanelEquipo.tsx` → valida la respuesta de `crearEquipo` antes de mostrarla y distingue formato inválido, rechazo HTTP y fallo de red.
- `apps/web/lib/operaciones.ts` y `lib/servicios.ts` → tipos `Equipo`, `EntradaEquipo`, `ErrorApi` (status + mensaje).
- `tests/respuestaEquipo.test.ts` → id como texto, null, campos ausentes, `Infinity`, negativos y roles no textuales.
- Entrada rechazada: guardar sin sesión → «Error 401: Inicia sesión» (captura `5-1-formacion.png`); nombre de menos de 3 caracteres → 400.

**Cómo se comprueba:**

![Rechazo de la API al guardar](capturas/5-1-formacion.png)

Editor del taller: los 3 casos en verde. `npm test` incluye `tests/respuestaEquipo.test.ts`.

**Decisión propia:** Valido la respuesta con un type guard en lugar de convertirla con `as`, porque TypeScript no existe en ejecución: si la API devolviera un id como texto, un `as Equipo` lo dejaría pasar y el error aparecería más adelante en la interfaz. Con `interpretarEquipo` el fallo de formato se muestra en el momento y se distingue de un rechazo HTTP o de un problema de red.

**Commit:** https://github.com/armandoalcasaressillas-cpu/nexo-heroes/commit/8a6729d

## Módulo 5 · GraphQL

**Requisito:** consumir el endpoint GraphQL de la docente: consultar misión, lugar y héroes con variables y ejecutar la mutación autenticada para asignar equipo; manejar `errors`.

**Dónde:**

- `apps/web/lib/consultas.ts` → `consultarMision(id)` (variable `id: Int!`) y `asignarEquipo(token, input)` (variable `input: AsignarInput!`, Bearer token); `ejecutar` rechaza cuando llega `errors` aunque el HTTP sea 200, conservando `extensions.status`.
- `apps/web/components/BriefingMision.tsx` → muestra nombre, lugar y héroes sugeridos en `/formacion/[id]`, con carga, error y Reintentar.
- `apps/web/components/PanelEquipo.tsx` → botón «Asignar a esta misión» (mutación) tras guardar el equipo; error con «Reintentar asignar».

**Cómo se comprueba:**

![Briefing consultado por GraphQL](capturas/5-3-graphql.png)

Editor del taller: los 3 casos en verde. Sin sesión, la mutación responde HTTP 200 con `errors[0].extensions.status = 401` («Inicia sesión») y la interfaz lo muestra como error, no como éxito.

**Decisión propia:** En GraphQL no basta con revisar `response.ok`: la API responde 200 incluso cuando la operación falla y pone el problema en `errors`. Por eso reviso primero `errors` y lanzo un Error con su mensaje y el `extensions.status`, de modo que un 401 por GraphQL limpia la sesión igual que un 401 por REST. La consulta de la misión es pública y la uso solo para el briefing; los héroes que devuelve son sugerencias por rol, no un equipo asignado.

**Commit:** https://github.com/armandoalcasaressillas-cpu/nexo-heroes/commit/dcbc70b

## Módulo 4 · Reactividad y signals

**Requisito:** laboratorio aislado con signals para presupuesto y potencia derivados; compararlo con React midiendo actualizaciones y explicar dónde conviene cada enfoque.

**Dónde:**

- `labs/signals/src/presupuesto.ts` → `crearPresupuesto(limite)`: `costes` (signal), `disponible` (computed), `añadir` y `retirar` sin mutar; cada llamada es independiente.
- `labs/signals/src/App.tsx` → `PanelSignals` (`useSignals`, `potenciaSignal` con computed) frente a `PanelReact` (useState + valores derivados en el render), con contadores de renders y un botón «Re-renderizar App».

**Cómo se comprueba:**

![Comparación de renders: signals frente a React](capturas/4-5-signals.png)

Editor del taller: los 3 casos en verde. `crearPresupuesto(100)`, `añadir(25)`, `añadir(30)` → disponible 45; `retirar(0)` → 70.

**Medición:** con la misma secuencia de clics, ambos paneles se vuelven a dibujar una vez por cambio de su propio estado; al pulsar «Re-renderizar App», el panel React se dibuja de nuevo junto con su padre, mientras que el panel de signals solo depende de las señales que lee. Los valores exactos están en la captura.

**Decisión propia:** Para el proyecto mantengo Context + reducer, porque el equipo lo comparten varias pantallas de Next.js y el reducer ya está probado; las señales convienen cuando hay valores derivados que cambian muy seguido (presupuesto y potencia mientras se recluta) y se quiere que solo se actualice lo que los lee, sin `useEffect` para sincronizar ni `useMemo` para evitar recálculos. La contrapartida es una dependencia más y un modelo distinto al de React que el equipo tiene que aprender.

**Commit:** https://github.com/armandoalcasaressillas-cpu/nexo-heroes/commit/0e55a00

## Módulo 6 · WebAssembly

**Requisito:** puntuación de equipos en WASM y en JavaScript con la misma fórmula, pruebas de paridad y fallback cuando WASM falla; medir incluyendo carga y transferencia.

**Dónde:**

- `wasm/potencia.wat` → función exportada `media(f64, f64, f64) → f64` sin redondear; compilada a `labs/vite/public/potencia.wasm` (57 bytes) con `wat2wasm`.
- `packages/dominio/potenciaWasm.ts` → `cargarMotor()` con `WebAssembly.instantiateStreaming`, fallback a `mediaJS` si falla, y `potenciaCon(media, equipo)` que redondea después de sumar.
- `labs/vite/src/Catalogo.tsx` → muestra la potencia del equipo, el motor usado (WebAssembly o JavaScript), el tiempo de carga y el motivo del fallback.
- `tests/potenciaWasm.test.ts` → `media(60,61,61) = 60.666…`, `media(0,0,0) = 0`, y paridad WASM = JS = `potenciaTotal` de `resumir.ts`.

**Cómo se comprueba:** `npm test` (paridad) y el laboratorio en http://localhost:5173: la línea «Potencia (WebAssembly)» con su tiempo de carga; renombrando `potencia.wasm` aparece «JavaScript, fallback» y el motivo.

**Decisión propia:** Uso WASM solo para la media de cada héroe y dejo el redondeo y la suma en JavaScript, con la misma fórmula que `resumir.ts`, para que las pruebas de paridad comparen exactamente lo mismo. No asumo que WASM sea más rápido: para tres sumas y una división el costo real está en descargar e instanciar el módulo, por eso la interfaz muestra el tiempo de carga; si el archivo falta o el navegador no lo admite, el fallback JavaScript da el mismo resultado y la app sigue funcionando.

**Commit:** https://github.com/armandoalcasaressillas-cpu/nexo-heroes/commit/95d7d20

## Módulo 6 · Performance web

**Requisito:** medir LCP, INP y CLS si hay datos de campo o, si solo hay laboratorio, identificar sus métricas y limitaciones; comparación reproducible antes/después, lazy loading, imágenes optimizadas y análisis del bundle.

**Estado:** parcial. Caché, deduplicación y mediciones de red hechas; falta la tabla de Lighthouse y optimizar los retratos.

**Dónde:**

- `apps/web/lib/cacheCatalogo.ts` → `crearCacheCatalogo(cargar)`: deduplica peticiones pendientes, invalida, no guarda fallos y evita que una respuesta vieja pise la nueva.
- `apps/web/components/HeroesPaginados.tsx` → una caché por página y botón «Actualizar».
- `docs/performance.md` → métricas de laboratorio y sus límites, peticiones antes/después (4 → 2), bundle (142 → 229 kB por Zod), chunk del import dinámico y WASM.

**Cómo se comprueba:** recorrido 1 → 2 → 1 → 2 en `/formacion/1`: solo 2 peticiones a `/heroes?pagina` (antes 4). Editor del taller: los 3 casos en verde.

**Decisión propia:** La caché guarda la promesa y no solo el resultado, para que dos componentes que piden la misma página al mismo tiempo compartan una única petición; un error no se guarda, así el siguiente intento vuelve a pedir, y al invalidar cambio de versión para que una respuesta lenta anterior no reemplace a la nueva. Solo la uso con el catálogo público: los equipos de cada cuenta nunca pasan por esta caché, porque es memoria compartida del navegador.

**Commit:** https://github.com/armandoalcasaressillas-cpu/nexo-heroes/commit/cecac5b

## Módulo 6 · Desarrollo asistido por IA

**Requisito:** tres usos de IA con prompt, fragmento recibido, revisión humana y prueba; una sugerencia rechazada con motivo.

**Dónde:**

- `docs/ia.md` → tres usos (EstadoCarga + Zod, lint de set-state-in-effect, 204 en el CRUD) y la sugerencia rechazada.
- `packages/dominio/normalizarIds.ts` → corrección de la propuesta `valor.map(Number).filter(Boolean)`.
- `tests/normalizarIds.test.ts` → caso del enunciado y un caso que demuestra que la propuesta de IA falla.
- `apps/web/components/PanelEquipo.tsx` → `importar`: valida con `normalizarIds` una selección pegada como JSON en «Importar selección».

**Cómo se comprueba:** `npm test` incluye `tests/normalizarIds.test.ts`.

**Decisión propia:** Rechacé la propuesta de la IA para normalizar IDs porque cambiaba el contrato: convertía el texto "2" y el booleano true en IDs válidos y aceptaba negativos y decimales. En una selección importada eso significa reclutar héroes que nadie eligió; por eso solo acepto valores que ya son enteros positivos y lo dejé fijado con una prueba que falla si alguien vuelve a la versión de la IA.

**Commit:** https://github.com/armandoalcasaressillas-cpu/nexo-heroes/commit/99ce409

## Módulo 6 · CI/CD y DevOps

**Requisito:** pipeline con instalación reproducible, lint, typecheck, pruebas y build; demostrar un fallo que bloquee la integración y una ejecución verde; vincular el deploy al pipeline.

**Dónde:** `.github/workflows/ci.yml`

- Eventos `push` y `pull_request`.
- Job `verificar` (ubuntu-latest): checkout → setup-node 22 → `npm ci` → `npm run lint` → `npm run typecheck` → `npm test -- --run` → `npm run build`, cada uno en su step; el primer fallo detiene el job.
- Job `web` (apps/web: npm ci, lint, build de Next.js) y job `signals` (labs/signals: npm ci, build), ambos con `needs: verificar`: si la raíz falla, no se construyen.

**Cómo se comprueba:**

- Ejecución verde: (enlace a la ejecución en la pestaña Actions)
- Ejecución roja: (enlace a la ejecución que falló; ver «Cómo provocar el fallo»)
- Cómo provocar el fallo: cambiar en `tests/reclutar.test.ts` el valor esperado de `sumarCreditos(20, 30, 40)` a 91, hacer push → el step «Pruebas» falla y «Build» no se ejecuta; revertir y hacer push → verde.

**Decisión propia:** Separé el pipeline en tres jobs y puse `needs: verificar` en los de Next.js y signals, porque si fallan las pruebas del dominio compartido no tiene sentido construir las apps que lo usan. Cada comando va en su propio step para que el registro muestre exactamente en cuál se rompió la integración; y uso `npm ci` en lugar de `npm install` para que el CI instale lo mismo que dice el lockfile y falle si el lockfile no coincide con package.json.

**Commit:** https://github.com/armandoalcasaressillas-cpu/nexo-heroes/commit/65a2468

## Módulo 6 · Despliegue en producción

**Requisito:** publicar el frontend con HTTPS y la URL de la API docente configurada por entorno; verificar rutas directas, inicio de sesión y guardado; procedimiento de rollback y prueba de humo; sin backend propio.

**Dónde:**

- `scripts/comprobarPublicacion.ts` → `comprobarPublicacion(frontend, api)`: consulta `{frontend}/catalogo` y `{api}/salud` en paralelo, normaliza barras, `null` si falla la red y `lista` solo con 200/200.
- `scripts/verificar.ts` → ejecuta la prueba de humo con la URL real (`npx tsx scripts/verificar.ts https://…`).
- `docs/despliegue.md` → URL de producción, commit desplegado, configuración de Vercel (Root Directory `apps/web`, `NEXT_PUBLIC_NEXO_API`), comprobación manual y ensayo de rollback.
- `apps/web/lib/config.ts` → `API_NEXO` sale de `NEXT_PUBLIC_NEXO_API`.

**Cómo se comprueba:** salida de `scripts/verificar.ts` con la URL de Vercel (`lista: true`) registrada en `docs/despliegue.md`. Editor del taller: los 3 casos en verde.

**Decisión propia:** La prueba de humo corre con Node y no desde la app, porque así no depende del CORS ni de que el propio frontend funcione para poder informar que está caído; consulta las dos URLs en paralelo y registra `null` cuando falla la red, de modo que si el frontend no responde igual se sabe si la API docente está bien. Para revertir uso «Promote to Production» de un despliegue anterior en Vercel, que no vuelve a construir y por eso es lo más rápido ante un error en producción.

**Commit:** https://github.com/armandoalcasaressillas-cpu/nexo-heroes/commit/eda6647

## Módulo 6 · Profesionalización frontend

**Requisito:** README ejecutable, decisiones técnicas, historial de commits, PR revisado, licencia de recursos, registro de incidencias y demostración de cinco minutos con una mejora realizada tras feedback.

**Dónde:**

- `README.md` → instalación de raíz y `apps/web`, scripts, estructura, configuración de prueba sin credenciales y licencia de recursos.
- Decisiones: `docs/decisiones/0001-nextjs-para-la-app-final.md`, `docs/rendering.md`, `docs/formatos.md`, `docs/performance.md`, `docs/despliegue.md`, `docs/ia.md`.
- Historial: un commit por paso en `main`; PR revisados #1 a #3 (captura `3-8-pr.png`).
- `docs/incidencias.md` → ocho incidencias con causa y solución, y la mejora hecha tras el feedback.
- `docs/defensa.md` → guion de la demostración de cinco minutos.
- `packages/dominio/revisarEntrega.ts` → `revisarEntrega(evidencias)`; `scripts/revisarEvidencias.ts` con el índice de los 29 pasos → `{ lista: true, faltantes: [] }`.
- `tests/revisarEntrega.test.ts` → ausentes, campos vacíos, duplicados y orden.

**Cómo se comprueba:** `npx tsx scripts/revisarEvidencias.ts` devuelve `{ lista: true, faltantes: [] }`; `npm test` incluye `tests/revisarEntrega.test.ts`. Editor del taller: los 3 casos en verde.

**Decisión propia:** `revisarEntrega` solo revisa la forma del índice (exactamente una evidencia por paso con ruta, símbolo y prueba), y por eso lo uso como lista de control y no como garantía: una ruta escrita no prueba que el archivo exista ni que la prueba pase. Un paso repetido lo marco como pendiente porque dos evidencias distintas para el mismo paso suelen indicar que una quedó vieja. El registro de incidencias lo mantuve con causa y solución porque varios errores (la configuración de Vercel, el `.gitignore` de Next) se repetirían en otra entrega si no quedaran escritos.

**Commit:** https://github.com/armandoalcasaressillas-cpu/nexo-heroes/commit/6b5fbb6
