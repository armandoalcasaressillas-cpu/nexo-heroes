import { describe, expect, it } from "vitest";
import { equipoReducer } from "../packages/dominio/equipoReducer";
import { probarReducer } from "./equipo.contrato";

type Accion = { tipo: string; id?: number };
const real = equipoReducer as (estado: number[], accion: Accion) => number[];

describe("equipoReducer (paso 10)", () => {
  it("añade al final sin mutar el estado original", () => {
    const estado = [1];
    const copia = [...estado];
    expect(equipoReducer(estado, { tipo: "añadir", id: 2 })).toEqual([1, 2]);
    expect(estado).toEqual(copia);
  });

  it("rechaza duplicados", () => {
    expect(equipoReducer([1, 2], { tipo: "añadir", id: 1 })).toEqual([1, 2]);
  });

  it("no admite un quinto integrante", () => {
    expect(equipoReducer([1, 2, 3, 4], { tipo: "añadir", id: 5 })).toEqual([1, 2, 3, 4]);
  });

  it("retira solo el id indicado", () => {
    expect(equipoReducer([1, 2, 3], { tipo: "retirar", id: 2 })).toEqual([1, 3]);
  });

  it("vacía el equipo", () => {
    expect(equipoReducer([1, 2], { tipo: "vaciar" })).toEqual([]);
  });
});

// Las pruebas deben DISTINGUIR una implementación correcta de versiones con errores.
describe("probarReducer distingue reducers correctos y defectuosos", () => {
  it("acepta el reducer real", () => {
    expect(probarReducer(real)).toBe(true);
  });

  it("rechaza uno que admite duplicados", () => {
    const conDuplicados = (e: number[], a: Accion) => (a.tipo === "añadir" ? [...e, a.id!] : real(e, a));
    expect(probarReducer(conDuplicados)).toBe(false);
  });

  it("rechaza uno que admite un quinto integrante", () => {
    const sinLimite = (e: number[], a: Accion) =>
      a.tipo === "añadir" && !e.includes(a.id!) ? [...e, a.id!] : real(e, a);
    expect(probarReducer(sinLimite)).toBe(false);
  });

  it("rechaza uno que muta el estado (push)", () => {
    const mutante = (e: number[], a: Accion) => {
      if (a.tipo === "añadir" && !e.includes(a.id!) && e.length < 4) {
        e.push(a.id!);
        return [...e];
      }
      return real(e, a);
    };
    expect(probarReducer(mutante)).toBe(false);
  });

  it("rechaza retirar defectuoso (quita el primero)", () => {
    const retiraMal = (e: number[], a: Accion) => (a.tipo === "retirar" ? e.slice(1) : real(e, a));
    expect(probarReducer(retiraMal)).toBe(false);
  });

  it("rechaza vaciar defectuoso (no vacía)", () => {
    const noVacia = (e: number[], a: Accion) => (a.tipo === "vaciar" ? e : real(e, a));
    expect(probarReducer(noVacia)).toBe(false);
  });

  it("rechaza uno que lanza excepciones", () => {
    expect(
      probarReducer(() => {
        throw new Error("roto");
      }),
    ).toBe(false);
  });
});
