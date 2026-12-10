// Autenticación del paso 19 contra /auth de la API docente.
// El token se guarda solo en memoria (Context); nunca en localStorage, cookies ni URL.

export type Credenciales = { usuario: string; clave: string };
export type Usuario = { id: number; usuario: string; rol: "operador" | "coordinador" };
export type Sesion = { token: string; expiraEn: string; usuario: Usuario };
export type ErrorApi = Error & { status: number; codigo?: string };

const API = (
  (typeof process !== "undefined" && process.env.NEXT_PUBLIC_NEXO_API) ||
  "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2"
).replace(/\/+$/, "");

// Error HTTP → Error con status numérico y el mensaje de la API. Fallo de red → el rechazo
// de fetch se propaga sin status. Así la interfaz distingue «credenciales malas» de «sin conexión».
async function enviar(ruta: string, opciones: RequestInit): Promise<Response> {
  const respuesta = await fetch(`${API}${ruta}`, opciones);
  if (!respuesta.ok) {
    let mensaje = `Error HTTP ${respuesta.status}`;
    let codigo: string | undefined;
    try {
      const cuerpo = await respuesta.json();
      mensaje = cuerpo?.error?.mensaje ?? mensaje;
      codigo = cuerpo?.error?.codigo;
    } catch {
      // sin cuerpo JSON
    }
    const error = new Error(mensaje) as ErrorApi;
    error.status = respuesta.status;
    error.codigo = codigo;
    throw error;
  }
  return respuesta;
}

function esUsuario(valor: unknown): valor is Usuario {
  const u = valor as Usuario;
  return (
    typeof u === "object" &&
    u !== null &&
    Number.isInteger(u.id) &&
    typeof u.usuario === "string" &&
    (u.rol === "operador" || u.rol === "coordinador")
  );
}

function esSesion(valor: unknown): valor is Sesion {
  const s = valor as Sesion;
  return (
    typeof s === "object" &&
    s !== null &&
    typeof s.token === "string" &&
    typeof s.expiraEn === "string" &&
    esUsuario(s.usuario)
  );
}

// Datos externos: se validan antes de usarlos. Forma inesperada → Error sin status.
async function leerSesion(respuesta: Response): Promise<Sesion> {
  const datos: unknown = await respuesta.json();
  if (!esSesion(datos)) throw new Error("Respuesta inválida");
  return datos;
}

const json = (datos: Credenciales): RequestInit => ({
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(datos),
});

// POST /auth/registro → 201 con la sesión. El rol lo asigna el servidor (operador).
export async function registrarUsuario(datos: Credenciales) {
  return leerSesion(await enviar("/auth/registro", json(datos)));
}

// POST /auth/login → 200 con la sesión.
export async function iniciarSesion(datos: Credenciales) {
  return leerSesion(await enviar("/auth/login", json(datos)));
}

// GET /auth/me con el token → el usuario de esa sesión (con su rol real).
export async function obtenerUsuarioActual(token: string) {
  const respuesta = await enviar("/auth/me", { headers: { Authorization: `Bearer ${token}` } });
  const datos: unknown = await respuesta.json();
  if (!esUsuario(datos)) throw new Error("Respuesta inválida");
  return datos;
}

// POST /auth/logout revoca el token: 204 sin cuerpo, por eso NO se llama a json().
export async function cerrarSesion(token: string): Promise<void> {
  await enviar("/auth/logout", { method: "POST", headers: { Authorization: `Bearer ${token}` } });
}
