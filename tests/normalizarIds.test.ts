import { describe, expect, it } from "vitest";
import { normalizarIds } from "../packages/dominio/normalizarIds";

describe("normalizarIds", () => {
  it("caso del enunciado", () => {
    expect(normalizarIds([2, "2", 0, -3, 1.5, true, 2, 9])).toEqual([2, 9]);
  });
  it("la propuesta de IA falla con el mismo caso", () => {
    const propuestaIA = (valor: unknown[]) => valor.map(Number).filter(Boolean);
    expect(propuestaIA([2, "2", 0, -3, 1.5, true, 2, 9])).not.toEqual([2, 9]);
  });
  it("no es array → []", () => {
    expect(normalizarIds("1,2")).toEqual([]);
    expect(normalizarIds(null)).toEqual([]);
  });
  it("descarta NaN e Infinity y no muta la entrada", () => {
    const entrada = Object.freeze([3, Number.NaN, Infinity, 3, 4]);
    expect(normalizarIds(entrada)).toEqual([3, 4]);
    expect(entrada).toHaveLength(5);
  });
});
