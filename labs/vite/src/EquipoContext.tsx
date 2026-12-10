import { useReducer, type ReactNode } from "react";
import { equipoReducer } from "@dominio/equipoReducer";
import { EquipoContext } from "./equipoContexto";

// Este archivo solo exporta el componente Provider: así Fast Refresh (HMR) funciona.
// El Context y el hook useEquipo viven en equipoContexto.ts.
export function EquipoProvider({ children }: { children: ReactNode }) {
  const [ids, dispatch] = useReducer(equipoReducer, []);
  return <EquipoContext.Provider value={{ ids, dispatch }}>{children}</EquipoContext.Provider>;
}
