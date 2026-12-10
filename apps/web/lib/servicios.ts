// Servicios web del paso 17: catálogo público (GET) y creación de equipos (POST con token).
// Archivo autocontenido: el editor del taller lo comprueba sin otros módulos.

export type EntradaEquipo = { nombre: string; integrantes: number[] };

export type Heroe = {
  id: number;
  nombre: string;
  rol: string;
  coste: number;
  fuerza: number;
  inteligencia: number;
  velocidad: number;
  arte?: { retrato: string; cuerpoCompleto?: string; columna: number; fila: number; columnas: number; filas: number };
};
export type Pagina<T> = { count: number; next: string | null; previous: string | null; results: T[] };
export type Equipo = EntradaEquipo & {
  id: number;
  usuarioId: number;
  coste: number;
  potencia: number;
  roles: string[];
};

// Error HTTP con status numérico y el mensaje que envía la API ({ error: { mensaje } }).
export type ErrorApi = Error & { status: number; codigo?: string };

// Base de la API v2. En Next.js sale de NEXT_PUBLIC_NEXO_API (.env.local / Vercel).
const API = (
  (typeof process !== "undefined" && process.env.NEXT_PUBLIC_NEXO_API) ||
  "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2"
).replace(/\/+$/, "");

async function pedir<T>(ruta: string, opciones?: RequestInit): Promise<T> {
  const respuesta = await fetch(`${API}${ruta}`, opciones); // un fallo de red rechaza aquí y se propaga
  if (!respuesta.ok) {
    let mensaje = `Error HTTP ${respuesta.status}`;
    let codigo: string | undefined;
    try {
      const cuerpo = await respuesta.json();
      mensaje = cuerpo?.error?.mensaje ?? mensaje;
      codigo = cuerpo?.error?.codigo;
    } catch {
      // cuerpo vacío o no JSON: se conserva el mensaje genérico
    }
    const error = new Error(mensaje) as ErrorApi;
    error.status = respuesta.status;
    error.codigo = codigo;
    throw error;
  }
  return (await respuesta.json()) as T;
}

// GET /heroes?pagina=N → la página completa: count, next, previous y results.
export async function obtenerHeroes(pagina: number) {
  const datos = await pedir<Pagina<Heroe>>(`/heroes?pagina=${pagina}`);
  if (!datos || !Array.isArray(datos.results) || typeof datos.count !== "number") {
    throw new Error("Respuesta inválida");
  }
  return datos;
}

// GET /heroes/{id} → el héroe recibido. Un id inexistente rechaza con status 404.
export async function obtenerHeroe(id: number) {
  const heroe = await pedir<Heroe>(`/heroes/${id}`);
  if (!heroe || typeof heroe.id !== "number" || typeof heroe.nombre !== "string") {
    throw new Error("Respuesta inválida");
  }
  return heroe;
}

// POST /equipos con el token de la sesión. La API calcula coste, potencia y roles.
export async function crearEquipo(token: string, datos: EntradaEquipo) {
  return pedir<Equipo>("/equipos", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify(datos),
  });
}
