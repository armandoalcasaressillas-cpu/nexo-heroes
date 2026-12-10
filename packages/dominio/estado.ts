import { z } from "zod";
import type { Heroe, Mision } from "./tipos";

// ── 1. Unión discriminada + genérico ─────────────────────────────────────
// Un solo valor describe la carga. La propiedad `estado` es el discriminante:
// según su valor, TypeScript sabe qué otras propiedades existen.
export type EstadoCarga<T> =
  | { estado: "cargando" }
  | { estado: "error"; error: string }
  | { estado: "listo"; datos: T };

// Ayudantes para crear cada variante sin repetir literales.
export const cargando = <T>(): EstadoCarga<T> => ({ estado: "cargando" });
export const fallo = <T>(error: string): EstadoCarga<T> => ({ estado: "error", error });
export const listo = <T>(datos: T): EstadoCarga<T> => ({ estado: "listo", datos });

// ── 2. Type guard ────────────────────────────────────────────────────────
// Si devuelve true, TypeScript estrecha `e` a la variante "listo" y deja leer e.datos.
export function estaListo<T>(e: EstadoCarga<T>): e is { estado: "listo"; datos: T } {
  return e.estado === "listo";
}

// ── 3. Validación en ejecución con Zod ───────────────────────────────────
// TypeScript desaparece al compilar: el JSON de la API llega como `unknown`
// y solo una validación en ejecución puede garantizar su forma.
const estadistica = z.number().int().min(0);

export const heroeSchema = z.object({
  id: z.number().int().positive(),
  nombre: z.string().min(1),
  rol: z.enum(["Vanguardia", "Control", "Soporte"]),
  coste: z.number().int().positive(),
  fuerza: estadistica,
  inteligencia: estadistica,
  velocidad: estadistica,
  arte: z
    .object({
      retrato: z.string(),
      cuerpoCompleto: z.string().optional(),
      columna: z.number().int().min(0),
      fila: z.number().int().min(0),
      columnas: z.number().int().positive(),
      filas: z.number().int().positive(),
    })
    .optional(),
}) satisfies z.ZodType<Heroe>; // si tipos.ts y el esquema se separan, typecheck falla

export const catalogoSchema = z.object({ heroes: z.array(heroeSchema) });

// Recibe `unknown` (nunca any): devuelve los héroes válidos o lanza un Error legible.
export function validarCatalogo(datos: unknown): Heroe[] {
  const resultado = catalogoSchema.safeParse(datos);
  if (!resultado.success) {
    const primero = resultado.error.issues[0];
    const ruta = primero?.path.join(".") || "catálogo";
    throw new Error(`Catálogo inválido en ${ruta}: ${primero?.message ?? "formato inesperado"}`);
  }
  return resultado.data.heroes;
}
// Misiones del catálogo. Si el JSON no trae misiones (por ejemplo el fixture), devuelve [].
export const misionSchema = z.object({
  id: z.number().int().positive(),
  nombre: z.string(),
  presupuesto: z.number().int().min(0),
  objetivo: z.number().int().min(0),
  rolesRequeridos: z.array(z.enum(["Vanguardia", "Control", "Soporte"])),
  lugarId: z.number().int().positive().optional(),
  descripcion: z.string().optional(),
}) satisfies z.ZodType<Mision>;

export function validarMisiones(datos: unknown): Mision[] {
  const resultado = z.object({ misiones: z.array(misionSchema).optional() }).safeParse(datos);
  return resultado.success ? (resultado.data.misiones ?? []) : [];
}
