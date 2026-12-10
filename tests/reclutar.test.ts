import { describe, expect, it } from "vitest";
import { reclutar, retirar, sumarCreditos } from "../packages/dominio/reclutar";
import type { Heroe } from "../packages/dominio/tipos";

const heroe = (id: number, coste = 20): Heroe => ({
  id,
  nombre: `H${id}`,
  rol: "Control",
  coste,
  fuerza: 50,
  inteligencia: 50,
  velocidad: 50,
});

describe("reclutar", () => {
  it("añade al final y devuelve un array nuevo", () => {
    const equipo = [heroe(1)];
    const nuevo = reclutar(equipo, heroe(2));
    expect(nuevo.map(h => h.id)).toEqual([1, 2]);
    expect(nuevo).not.toBe(equipo);
  });

  it("no muta el equipo original (detecta un push accidental)", () => {
    // Object.freeze hace que un push lance TypeError: si reclutar mutara, esta prueba falla.
    const equipo = Object.freeze([heroe(1)]) as Heroe[];
    expect(() => reclutar(equipo, heroe(2))).not.toThrow();
    expect(equipo).toHaveLength(1);
  });

  it("no admite duplicados", () => {
    const equipo = [heroe(1)];
    expect(reclutar(equipo, heroe(1))).toHaveLength(1);
  });

  it("no admite un quinto integrante", () => {
    const lleno = [heroe(1), heroe(2), heroe(3), heroe(4)];
    expect(reclutar(lleno, heroe(5))).toHaveLength(4);
  });

  it("retirar quita sin mutar", () => {
    const equipo = Object.freeze([heroe(1), heroe(2)]) as Heroe[];
    expect(retirar(equipo, 1).map(h => h.id)).toEqual([2]);
    expect(equipo).toHaveLength(2);
  });
});

describe("sumarCreditos (rest)", () => {
  it("suma 20 + 30 + 40", () => expect(sumarCreditos(20, 30, 40)).toBe(90));
  it("sin argumentos devuelve 0", () => expect(sumarCreditos()).toBe(0));
  it("acepta spread de un array", () => expect(sumarCreditos(...[10, 15])).toBe(25));
});
