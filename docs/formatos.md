# Formatos de intercambio en NEXO

| Formato | Dónde se usa | Cómo se valida | Límites |
| --- | --- | --- | --- |
| **JSON** | Respuestas de la API: catálogo, héroes y misiones (`packages/dominio/cargar.ts`, `estado.ts`) | `response.ok` antes de leer; luego Zod (`catalogoSchema`, `misionSchema`) porque `response.json()` no garantiza la forma. El JSON llega como `unknown`. | Solo texto: no hay fechas, `undefined` ni funciones. Números grandes pierden precisión. La API rechaza cuerpos de más de 16 KiB (413) y sin `Content-Type: application/json` (415). |
| **URLSearchParams** | Filtros compartibles `?nombre=…&rol=…` (`packages/dominio/filtros.ts`, `Catalogo.tsx`) | `leerFiltros` acepta solo roles conocidos y recorta el nombre a 60 caracteres: la URL la puede editar cualquiera. | Todo es texto (un número llega como `"3"`). Una clave puede repetirse (`getAll`). Las URL largas se cortan (~2000 caracteres en la práctica). No poner datos privados: quedan en el historial y en los registros. |
| **FormData** | Formulario «Nombre del equipo» (`Catalogo.tsx` → `guardarNombre`) | `String(datos.get("nombre")).trim()` y longitud de 3 a 60 antes de usarlo. | Los valores son `string` o `File`, nunca números ni booleanos: hay que convertir. Un campo ausente devuelve `null`. Varios campos con el mismo nombre requieren `getAll`. La API docente no acepta FormData: para enviarlo hay que convertirlo a JSON. |

## Comprobaciones

- `serializarFiltros("Peña & Roja", "Control")` → `nombre=Pe%C3%B1a+%26+Roja&rol=Control`, y `leerFiltros` lo devuelve igual.
- `leerFiltros("rol=Hacker")` → rol vacío (descartado).
- Formulario con «ab» → «El nombre debe tener entre 3 y 60 caracteres».
