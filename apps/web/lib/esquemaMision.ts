import { z } from "zod";
import { equipoSchema } from "./formulario";
import type { Heroe, Mision } from "../../../packages/dominio/tipos";
import { costeTotal, potenciaTotal } from "../../../packages/dominio/resumir";

// Reglas de la misión sobre el esquema base: presupuesto, roles y potencia.
// Los mensajes se asignan al campo «integrantes» para mostrarlos junto a él.
export function esquemaParaMision(heroes: Heroe[], mision: Mision) {
  return equipoSchema.superRefine((datos, ctx) => {
    const equipo = datos.integrantes
      .map(id => heroes.find(h => h.id === id))
      .filter((h): h is Heroe => h !== undefined);
    const coste = costeTotal(equipo);
    if (coste > mision.presupuesto) {
      ctx.addIssue({
        code: "custom",
        path: ["integrantes"],
        message: `Coste ${coste} supera el presupuesto de ${mision.presupuesto}`,
      });
    }
    const faltan = mision.rolesRequeridos.filter(rol => !equipo.some(h => h.rol === rol));
    if (faltan.length > 0) {
      ctx.addIssue({ code: "custom", path: ["integrantes"], message: `Faltan roles: ${faltan.join(", ")}` });
    }
    const potencia = potenciaTotal(equipo);
    if (potencia < mision.objetivo) {
      ctx.addIssue({
        code: "custom",
        path: ["integrantes"],
        message: `Potencia ${potencia} no alcanza el objetivo de ${mision.objetivo}`,
      });
    }
  });
}
