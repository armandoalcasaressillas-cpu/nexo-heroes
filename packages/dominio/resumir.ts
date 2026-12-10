import type { Heroe, Mision, Rol } from "./tipos";

export type Resumen = { coste: number; potencia: number; roles: Rol[] };

// Estadísticas de una ficha como lista: la UI las recorre con map en vez de repetir marcado.
export const ESTADISTICAS = [
  { clave: "fuerza", etiqueta: "Fuerza" },
  { clave: "inteligencia", etiqueta: "Intelecto" },
  { clave: "velocidad", etiqueta: "Velocidad" },
] as const;

// Media de un héroe SIN redondear: el redondeo se hace una sola vez al final.
export const mediaHeroe = (h: Heroe): number => (h.fuerza + h.inteligencia + h.velocidad) / 3;

// reduce: suma de costes. Equipo vacío → 0.
export const costeTotal = (equipo: Heroe[]): number => equipo.reduce((total, h) => total + h.coste, 0);

// map + reduce, y redondeo de la SUMA (no de cada media). Equipo vacío → 0.
export const potenciaTotal = (equipo: Heroe[]): number =>
  Math.round(equipo.map(mediaHeroe).reduce((total, media) => total + media, 0));

// filter con índice: conserva la primera aparición de cada rol, en orden.
export const rolesDe = (equipo: Heroe[]): Rol[] =>
  equipo.map(h => h.rol).filter((rol, i, todos) => todos.indexOf(rol) === i);

export const resumirEquipo = (equipo: Heroe[]): Resumen => ({
  coste: costeTotal(equipo),
  potencia: potenciaTotal(equipo),
  roles: rolesDe(equipo),
});

// find: busca un héroe por id (undefined si no existe).
export const buscarHeroe = (heroes: Heroe[], id: number): Heroe | undefined => heroes.find(h => h.id === id);

// every + some: ¿el equipo cubre todos los roles requeridos y cumple presupuesto y objetivo?
export const cumpleRequisitos = (equipo: Heroe[], mision: Mision) => {
  const { coste, potencia } = resumirEquipo(equipo);
  const tamano = equipo.length >= 2 && equipo.length <= 4;
  const roles = mision.rolesRequeridos.every(rol => equipo.some(h => h.rol === rol));
  const presupuesto = coste <= mision.presupuesto;
  const objetivo = potencia >= mision.objetivo;
  return { tamano, roles, presupuesto, objetivo, valido: tamano && roles && presupuesto && objetivo };
};
