import { describe, expect, it } from "vitest";
import { esEquipo, interpretarEquipo } from "../apps/web/lib/respuestaEquipo";

const valido = {
  id: 83,
  usuarioId: 7,
  nombre: "Guardia del Alba",
  integrantes: [1, 2, 3],
  coste: 75,
  potencia: 184,
  roles: ["Vanguardia"],
};

describe("respuestaEquipo (type guard)", () => {
  it("acepta y conserva un equipo válido", () => {
    expect(interpretarEquipo(valido)).toEqual({ ok: true, equipo: valido });
  });
  it("rechaza id como texto (caso del enunciado)", () => {
    expect(interpretarEquipo({ ...valido, id: "83" })).toEqual({ ok: false, error: "Respuesta inválida" });
  });
  it("rechaza null, campos ausentes y tipos alterados", () => {
    expect(esEquipo(null)).toBe(false);
    const sinRoles = Object.fromEntries(Object.entries(valido).filter(([clave]) => clave !== "roles"));
    expect(esEquipo(sinRoles)).toBe(false);
    expect(esEquipo({ ...valido, integrantes: [1, "2"] })).toBe(false);
    expect(esEquipo({ ...valido, coste: Infinity })).toBe(false);
    expect(esEquipo({ ...valido, potencia: -1 })).toBe(false);
    expect(esEquipo({ ...valido, roles: [1] })).toBe(false);
  });
});
