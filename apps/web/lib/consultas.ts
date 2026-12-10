// GraphQL del paso 22: una consulta pública y una mutación autenticada.
// Las dos usan POST /graphql con { query, variables }; POST aquí no significa «guardar».

export type MisionGraphQL = {
  nombre: string;
  lugar: { nombre: string };
  heroes: { id: number; nombre: string; rol: string }[];
};
export type AsignacionGraphQL = { id: number; equipoId: number; misionId: number };
export type ErrorGraphQL = Error & { status?: number; codigo?: string };

const API = (
  (typeof process !== "undefined" && process.env.NEXT_PUBLIC_NEXO_API) ||
  "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2"
).replace(/\/+$/, "");

const CONSULTA_MISION = `query Mision($id: Int!) {
  mision(id: $id) {
    nombre
    lugar { nombre }
    heroes { id nombre rol }
  }
}`;

const MUTACION_ASIGNAR = `mutation Asignar($input: AsignarInput!) {
  asignarEquipo(input: $input) {
    id
    equipoId
    misionId
  }
}`;

// GraphQL puede responder HTTP 200 con { errors: [...] }: eso NO es éxito.
// Se rechaza con el mensaje del primer error y, si viene, su extensions.status.
async function ejecutar<T>(query: string, variables: Record<string, unknown>, token?: string): Promise<T> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;
  const respuesta = await fetch(`${API}/graphql`, {
    method: "POST",
    headers,
    body: JSON.stringify({ query, variables }),
  }); // un fallo de red rechaza aquí y se propaga

  const cuerpo = await respuesta.json().catch(() => null);
  const errores = cuerpo?.errors;
  if (Array.isArray(errores) && errores.length > 0) {
    const error = new Error(errores[0]?.message ?? "Error de GraphQL") as ErrorGraphQL;
    error.status = errores[0]?.extensions?.status ?? respuesta.status;
    error.codigo = errores[0]?.extensions?.code;
    throw error;
  }
  if (!respuesta.ok) {
    const error = new Error(`Error HTTP ${respuesta.status}`) as ErrorGraphQL;
    error.status = respuesta.status;
    throw error;
  }
  if (!cuerpo || typeof cuerpo.data !== "object" || cuerpo.data === null) throw new Error("Respuesta inválida");
  return cuerpo.data as T;
}

// Consulta pública: misión, lugar y héroes con los roles requeridos (sugeridos, no asignados).
export async function consultarMision(id: number) {
  const data = await ejecutar<{ mision: MisionGraphQL | null }>(CONSULTA_MISION, { id });
  if (!data.mision) throw new Error("Misión no encontrada");
  return data.mision;
}

// Mutación autenticada: asigna un equipo propio a una misión. Requiere el token de REST.
export async function asignarEquipo(token: string, input: { equipoId: number; misionId: number }) {
  const data = await ejecutar<{ asignarEquipo: AsignacionGraphQL }>(MUTACION_ASIGNAR, { input }, token);
  return data.asignarEquipo;
}
