export type Accion = { tipo: "añadir"; id: number } | { tipo: "retirar"; id: number } | { tipo: "vaciar" };

export const MAXIMO_INTEGRANTES = 4;

// Reducer puro: recibe el estado actual y una acción, y devuelve el estado siguiente.
// Nunca modifica `estado`; cuando nada cambia devuelve la MISMA referencia,
// así React sabe que no tiene que volver a pintar.
export function equipoReducer(estado: number[], accion: Accion): number[] {
  switch (accion.tipo) {
    case "añadir":
      if (estado.includes(accion.id) || estado.length >= MAXIMO_INTEGRANTES) return estado;
      return [...estado, accion.id];
    case "retirar":
      return estado.includes(accion.id) ? estado.filter(id => id !== accion.id) : estado;
    case "vaciar":
      return estado.length === 0 ? estado : [];
  }
}
