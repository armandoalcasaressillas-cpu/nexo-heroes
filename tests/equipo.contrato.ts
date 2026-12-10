type Reducer = (estado: number[], accion: { tipo: string; id?: number }) => number[];

// Compara dos arrays de IDs por contenido y orden.
const iguales = (a: number[], b: number[]): boolean =>
  Array.isArray(a) && a.length === b.length && a.every((valor, i) => valor === b[i]);

// Ejecuta una acción y comprueba DOS cosas: el resultado esperado y que el estado
// original siga igual que su copia (si el reducer mutó, la copia lo delata).
function caso(reducer: Reducer, estado: number[], accion: { tipo: string; id?: number }, esperado: number[]): boolean {
  const copia = [...estado];
  const resultado = reducer(estado, accion);
  return iguales(resultado, esperado) && iguales(estado, copia);
}

// Devuelve true solo si el reducer recibido cumple todas las reglas del equipo.
// Cualquier excepción del reducer cuenta como fallo.
export function probarReducer(reducer: (estado: number[], accion: { tipo: string; id?: number }) => number[]): boolean {
  try {
    return [
      caso(reducer, [], { tipo: "añadir", id: 1 }, [1]), // añadir a vacío
      caso(reducer, [1], { tipo: "añadir", id: 2 }, [1, 2]), // añadir al final, sin mutar
      caso(reducer, [1, 2], { tipo: "añadir", id: 1 }, [1, 2]), // rechaza duplicado
      caso(reducer, [1, 2, 3, 4], { tipo: "añadir", id: 5 }, [1, 2, 3, 4]), // máximo cuatro
      caso(reducer, [1, 2, 3], { tipo: "retirar", id: 2 }, [1, 3]), // retira el indicado
      caso(reducer, [1, 2], { tipo: "retirar", id: 9 }, [1, 2]), // retirar inexistente no cambia
      caso(reducer, [1, 2, 3], { tipo: "vaciar" }, []), // vaciar
      caso(reducer, [], { tipo: "vaciar" }, []), // vaciar ya vacío
    ].every(Boolean);
  } catch {
    return false;
  }
}
