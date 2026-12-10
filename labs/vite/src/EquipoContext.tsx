import { createContext, useContext, useReducer, type Dispatch, type ReactNode } from "react";
import { type Accion, equipoReducer } from "../../../packages/dominio/equipoReducer";

// Estado LOCAL compartido: los IDs del equipo. No guarda héroes completos
// (eso es estado remoto, viene del catálogo) para no duplicar datos.
type ValorEquipo = { ids: number[]; dispatch: Dispatch<Accion> };

const EquipoContext = createContext<ValorEquipo | null>(null);

export function EquipoProvider({ children }: { children: ReactNode }) {
  const [ids, dispatch] = useReducer(equipoReducer, []);
  return <EquipoContext.Provider value={{ ids, dispatch }}>{children}</EquipoContext.Provider>;
}

// Hook propio para leer el Context; falla con un mensaje claro si falta el Provider.
export function useEquipo(): ValorEquipo {
  const valor = useContext(EquipoContext);
  if (!valor) throw new Error("useEquipo debe usarse dentro de <EquipoProvider>");
  return valor;
}
