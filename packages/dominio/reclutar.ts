import type { Heroe } from "./tipos";

export const MAXIMO_EQUIPO = 4;

// Devuelve un equipo NUEVO con el héroe al final. Nunca usa push: el array recibido
// no cambia, y React detecta el cambio porque la referencia es distinta.
// Duplicado o equipo lleno → devuelve el mismo equipo sin cambios.
export function reclutar(equipo: Heroe[], heroe: Heroe): Heroe[] {
  const yaEsta = equipo.some(h => h.id === heroe.id);
  if (yaEsta || equipo.length >= MAXIMO_EQUIPO) return equipo;
  return [...equipo, heroe];
}

// Contraparte de reclutar: filter también crea un array nuevo.
export function retirar(equipo: Heroe[], id: number): Heroe[] {
  return equipo.filter(h => h.id !== id);
}

// Rest: recibe cualquier cantidad de costes como un array. sumarCreditos(20, 30, 40) → 90.
export function sumarCreditos(...costes: number[]): number {
  return costes.reduce((total, coste) => total + coste, 0);
}
