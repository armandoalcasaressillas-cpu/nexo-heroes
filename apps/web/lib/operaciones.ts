// Operaciones REST privadas del paso 18: equipos y asignaciones de la cuenta en sesión.
// Archivo autocontenido para el editor del taller. Todas las rutas llevan Authorization.

export type Equipo = {
  id: number;
  usuarioId: number;
  nombre: string;
  integrantes: number[];
  coste: number;
  potencia: number;
  roles: string[];
};
export type Asignacion = { id: number; usuarioId: number; equipoId: number; misionId: number };
export type ErrorApi = Error & { status: number; codigo?: string };

const API =
  ((typeof process !== "undefined" && process.env.NEXT_PUBLIC_NEXO_API) ||
    "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2").replace(/\/+$/, "");

// Petición autenticada. `cuerpo` se envía como JSON (POST, PUT, PATCH).
// 204 → undefined SIN leer JSON (no hay cuerpo). Error HTTP → Error con status y mensaje de la API.
// Fallo de red → el rechazo de fetch se propaga sin status.
async function pedir<T>(token: string, metodo: string, ruta: string, cuerpo?: unknown): Promise<T> {
  const headers: Record<string, string> = { Authorization: `Bearer ${token}` };
  if (cuerpo !== undefined) headers["Content-Type"] = "application/json";
  const respuesta = await fetch(`${API}${ruta}`, {
    method: metodo,
    headers,
    body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
  });

  if (!respuesta.ok) {
    let mensaje = `Error HTTP ${respuesta.status}`;
    let codigo: string | undefined;
    try {
      const datos = await respuesta.json();
      mensaje = datos?.error?.mensaje ?? mensaje;
      codigo = datos?.error?.codigo;
    } catch {
      // sin cuerpo JSON: mensaje genérico
    }
    const error = new Error(mensaje) as ErrorApi;
    error.status = respuesta.status;
    error.codigo = codigo;
    throw error;
  }

  if (respuesta.status === 204) return undefined as T;
  return (await respuesta.json()) as T;
}

// ── Equipos ──────────────────────────────────────────────────────────────
export async function listarEquipos(token: string) {
  return pedir<Equipo[]>(token, "GET", "/equipos");
}

export async function obtenerEquipo(token: string, id: number) {
  return pedir<Equipo>(token, "GET", `/equipos/${id}`);
}

export async function crearEquipo(token: string, datos: Record<string, unknown>) {
  return pedir<Equipo>(token, "POST", "/equipos", datos);
}

// PUT reemplaza TODOS los campos editables (nombre e integrantes).
export async function reemplazarEquipo(token: string, id: number, datos: Record<string, unknown>) {
  return pedir<Equipo>(token, "PUT", `/equipos/${id}`, datos);
}

// PATCH modifica solo los campos enviados.
export async function actualizarEquipo(token: string, id: number, cambios: Record<string, unknown>) {
  return pedir<Equipo>(token, "PATCH", `/equipos/${id}`, cambios);
}

// 204 sin cuerpo; 409 si el equipo todavía tiene asignaciones.
export async function eliminarEquipo(token: string, id: number) {
  return pedir<undefined>(token, "DELETE", `/equipos/${id}`);
}

// ── Asignaciones ─────────────────────────────────────────────────────────
export async function listarAsignaciones(token: string) {
  return pedir<Asignacion[]>(token, "GET", "/asignaciones");
}

export async function obtenerAsignacion(token: string, id: number) {
  return pedir<Asignacion>(token, "GET", `/asignaciones/${id}`);
}

export async function crearAsignacion(token: string, datos: Record<string, unknown>) {
  return pedir<Asignacion>(token, "POST", "/asignaciones", datos);
}

export async function reemplazarAsignacion(token: string, id: number, datos: Record<string, unknown>) {
  return pedir<Asignacion>(token, "PUT", `/asignaciones/${id}`, datos);
}

export async function actualizarAsignacion(token: string, id: number, cambios: Record<string, unknown>) {
  return pedir<Asignacion>(token, "PATCH", `/asignaciones/${id}`, cambios);
}

export async function eliminarAsignacion(token: string, id: number) {
  return pedir<undefined>(token, "DELETE", `/asignaciones/${id}`);
}
