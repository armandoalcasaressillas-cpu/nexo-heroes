import { describe, expect, it } from "vitest";
import { leerFormulario } from "../apps/web/lib/formulario";

const formulario = (nombre: string, ...integrantes: string[]) => {
  const datos = new FormData();
  datos.set("nombre", nombre);
  integrantes.forEach(id => datos.append("integrantes", id));
  return datos;
};

describe("leerFormulario (Zod + FormData)", () => {
  it("recorta el nombre y convierte los IDs", () => {
    expect(leerFormulario(formulario("  Equipo norte  ", "2", "9"))).toEqual({
      success: true,
      data: { nombre: "Equipo norte", integrantes: [2, 9] },
    });
  });
  it("rechaza nombre corto, un solo integrante, cinco integrantes e IDs repetidos", () => {
    expect(leerFormulario(formulario("ab", "1", "2")).success).toBe(false);
    expect(leerFormulario(formulario("Equipo", "1")).success).toBe(false);
    expect(leerFormulario(formulario("Equipo", "1", "2", "3", "4", "5")).success).toBe(false);
    expect(leerFormulario(formulario("Equipo", "3", "3")).success).toBe(false);
  });
  it("rechaza IDs no numéricos o no positivos", () => {
    expect(leerFormulario(formulario("Equipo", "x", "2")).success).toBe(false);
    expect(leerFormulario(formulario("Equipo", "0", "2")).success).toBe(false);
  });
});
