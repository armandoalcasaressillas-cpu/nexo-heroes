// Validación en ejecución de la respuesta de equipos (paso 21). Sin `as` sobre datos inválidos.
export type Equipo = {
  id: number;
  usuarioId: number;
  nombre: string;
  integrantes: number[];
  coste: number;
  potencia: number;
  roles: string[];
};

const enteroPositivo = (v: unknown): v is number => typeof v === "number" && Number.isInteger(v) && v > 0;
const noNegativoFinito = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v) && v >= 0;

export function esEquipo(valor: unknown): valor is Equipo {
  if (typeof valor !== "object" || valor === null) return false;
  const e = valor as Record<string, unknown>;
  return (
    enteroPositivo(e.id) &&
    enteroPositivo(e.usuarioId) &&
    typeof e.nombre === "string" &&
    Array.isArray(e.integrantes) &&
    e.integrantes.every(enteroPositivo) &&
    noNegativoFinito(e.coste) &&
    noNegativoFinito(e.potencia) &&
    Array.isArray(e.roles) &&
    e.roles.every((r) => typeof r === "string")
  );
}

export function interpretarEquipo(valor: unknown): { ok: true; equipo: Equipo } | { ok: false; error: string } {
  return esEquipo(valor) ? { ok: true, equipo: valor } : { ok: false, error: "Respuesta inválida" };
}
