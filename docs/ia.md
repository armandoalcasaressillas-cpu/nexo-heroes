# Registro de uso de IA en NEXO

Asistente usado: Claude. No se enviaron credenciales, tokens ni datos personales; las pruebas contra la API
usan variables de entorno escritas solo en la terminal.

## Uso 1 · Estados de carga con unión discriminada (paso 3, tema 3.7)

- **Prompt (resumen):** «Reemplaza los tres useState de carga de App.tsx por un tipo EstadoCarga<T> y valida el catálogo con Zod sin usar any».
- **Fragmento recibido:** `EstadoCarga<T>` con variantes `cargando | error | listo`, el type guard `estaListo` y `heroeSchema ... satisfies z.ZodType<Heroe>` (`packages/dominio/estado.ts`).
- **Revisión humana:** comprobé que `satisfies` hace fallar `typecheck` si `tipos.ts` y el esquema se separan; escribí `console.log(catalogo.datos)` fuera del type guard y TypeScript lo rechazó (captura `3-7-typecheck.png`).
- **Prueba:** fixture `labs/vite/src/fixtures/catalogo-invalido.json` con un coste en texto → la UI muestra `heroes.1.coste` (captura `3-7-invalido.png`).

## Uso 2 · Error de lint `react-hooks/set-state-in-effect` (paso 13, tema 3.8)

- **Prompt (resumen):** pegué la salida de `npm run lint` con el error en `useCatalogo.ts`.
- **Fragmento recibido:** quitar `setCatalogo(cargando())` del cuerpo del efecto y ponerlo en `reintentar()` (evento de clic); separar `useEquipo` en `equipoContexto.ts` para Fast Refresh.
- **Revisión humana:** verifiqué que el estado inicial ya es «cargando», así que el primer render no cambia; probé Reintentar con la red en Offline.
- **Prueba:** `npm run lint` sin errores ni advertencias (captura `3-8-scripts.png`).

## Uso 3 · Respuestas 204 y errores HTTP en el CRUD (paso 18, tema 5.2)

- **Prompt (resumen):** «Implementa las doce operaciones de equipos y asignaciones con token, sin leer JSON en 204 y con status en los errores».
- **Fragmento recibido:** función `pedir` en `apps/web/lib/operaciones.ts` que devuelve `undefined` en 204 y lanza `Error` con `status` y el mensaje de la API.
- **Revisión humana:** probé con un fetch simulado cuyo `json()` lanza en 204: el código no lo llama. En la app, eliminar un equipo asignado muestra el 409.
- **Prueba:** editor del taller en verde y `/equipos` en la app.

## Sugerencia rechazada · `normalizarIds` (paso 26)

- **Propuesta:** `valor.map(Number).filter(Boolean)`.
- **Por qué la rechacé:** convierte `"2"` y `true` en IDs válidos, acepta `-3` y `1.5`, no quita duplicados y lanza si `valor` no es un array. Con `[2,"2",0,-3,1.5,true,2,9]` devuelve `[2,2,-3,1.5,1,2,9]` en vez de `[2,9]`.
- **Corrección:** `packages/dominio/normalizarIds.ts` (solo enteros positivos de tipo number, `Set` para duplicados, sin mutar).
- **Prueba:** `tests/normalizarIds.test.ts` incluye un caso que demuestra que la propuesta falla.
- **Uso en la app:** «Importar selección» en el panel de `/formacion/[id]` (`apps/web/components/PanelEquipo.tsx` → `importar`): pegar `[2, "2", 0, -3, 1.5, true, 2, 9]` recluta solo a los héroes 2 y 9. El formulario del equipo sigue validando con Zod aparte: `normalizarIds` no oculta sus errores.
