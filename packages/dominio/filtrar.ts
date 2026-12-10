import type { Heroe, Rol } from "./tipos";

// Quita tildes y mayúsculas para comparar: "CÓNDOR" y "condor" quedan iguales.
const normalizar = (texto: string): string =>
  texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

// Cierre léxico: la función devuelta "recuerda" `buscado`, ya normalizado una sola vez,
// aunque crearFiltroNombre ya haya terminado de ejecutarse.
export const crearFiltroNombre = (texto: string) => {
  const buscado = normalizar(texto);
  return (heroe: Heroe): boolean => normalizar(heroe.nombre).includes(buscado);
};

// Búsqueda por nombre. Vacía → conserva todos; sin coincidencias → [].
export const filtrarPorNombre = (heroes: Heroe[], texto: string): Heroe[] =>
  normalizar(texto) === "" ? heroes : heroes.filter(crearFiltroNombre(texto));

// Filtro por rol con callback anónimo; "Todos" no filtra.
export const filtrarPorRol = (heroes: Heroe[], rol: Rol | "Todos"): Heroe[] =>
  rol === "Todos" ? heroes : heroes.filter(heroe => heroe.rol === rol);
