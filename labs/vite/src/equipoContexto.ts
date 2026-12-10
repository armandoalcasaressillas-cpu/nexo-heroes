import { createContext, useContext, type Dispatch } from "react";
import type { Accion } from "@dominio/equipoReducer";

// Estado LOCAL compartido: los IDs del equipo. No guarda héroes completos
// (eso es estado remoto, viene del catálogo) para no duplicar datos.
export type ValorEquipo = { ids: number[]; dispatch: Dispatch<Accion> };

export const EquipoContext = createContext<ValorEquipo | null>(null);

// Hook propio para leer el Context; falla con un mensaje claro si falta el Provider.
export function useEquipo(): ValorEquipo {
  const valor = useContext(EquipoContext);
  if (!valor) throw new Error("useEquipo debe usarse dentro de <EquipoProvider>");
  return valor;
}
