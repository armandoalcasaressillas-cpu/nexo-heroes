import type { ErrorApi } from "./autenticacion";
import { API_NEXO } from "./config";

export type EntradaMision = {
  nombre: string;
  lugarId: number;
  presupuesto: number;
  objetivo: number;
  rolesRequeridos: ("Vanguardia" | "Control" | "Soporte")[];
};
export type MisionCreada = EntradaMision & { id: number };

// POST /misiones: solo una cuenta coordinadora. Un operador recibe 403 aunque entre por URL:
// ocultar el enlace mejora la interfaz, pero el permiso lo verifica la API.
export async function publicarMision(token: string, datos: EntradaMision): Promise<MisionCreada> {
  const respuesta = await fetch(`${API_NEXO.replace(/\/+$/, "")}/misiones`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify(datos),
  });
  if (!respuesta.ok) {
    const cuerpo = await respuesta.json().catch(() => null);
    const error = new Error(cuerpo?.error?.mensaje ?? `Error HTTP ${respuesta.status}`) as ErrorApi;
    error.status = respuesta.status;
    throw error;
  }
  return (await respuesta.json()) as MisionCreada;
}
