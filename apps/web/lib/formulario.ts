import { z } from "zod";

// Esquema del equipo según el contrato de la API: nombre de 3 a 60 caracteres (recortado)
// e integrantes como number[] de 2 a 4 enteros positivos sin repetir.
export const equipoSchema = z.object({
  nombre: z
    .string()
    .trim()
    .min(3, "El nombre debe tener al menos 3 caracteres")
    .max(60, "El nombre no puede pasar de 60 caracteres"),
  integrantes: z
    .array(z.number().int().positive("Cada integrante debe ser un héroe válido"))
    .min(2, "Elige al menos 2 héroes")
    .max(4, "Máximo 4 héroes")
    .refine((ids) => new Set(ids).size === ids.length, "No repitas héroes"),
});

export type DatosEquipo = z.infer<typeof equipoSchema>;

// FormData solo entrega texto: el nombre se lee una vez y los integrantes con getAll
// (hay varios campos con el mismo nombre) y se convierten a número antes de validar.
export function leerFormulario(form: FormData) {
  const datos = {
    nombre: String(form.get("nombre") ?? ""),
    integrantes: form.getAll("integrantes").map((valor) => Number(valor)),
  };
  return equipoSchema.safeParse(datos);
}
