import type { Rol } from "./tipos";

export type Filtros = { nombre: string; rol: Rol | "" };

const ROLES: readonly string[] = ["Vanguardia", "Control", "Soporte"];

// Convierte los filtros en query string compartible: "nombre=Pe%C3%B1a+Roja&rol=Control".
// URLSearchParams codifica ñ, espacios y & por nosotros; concatenar a mano rompería
// la URL con un nombre como "A&B" (el & se leería como otro parámetro).
export function serializarFiltros(nombre: string, rol: string): string {
  return new URLSearchParams({ nombre, rol }).toString();
}

// Lee los filtros de una query string. Todo lo que viene de la URL es texto libre
// que cualquiera puede editar: un rol desconocido se descarta en vez de confiar en él.
export function leerFiltros(query: string): Filtros {
  const params = new URLSearchParams(query);
  const nombre = (params.get("nombre") ?? "").slice(0, 60);
  const rol = params.get("rol") ?? "";
  return { nombre, rol: ROLES.includes(rol) ? (rol as Rol) : "" };
}
