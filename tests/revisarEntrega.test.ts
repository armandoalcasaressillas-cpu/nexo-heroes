import { describe, expect, it } from "vitest";
import { revisarEntrega, type Evidencia } from "../packages/dominio/revisarEntrega";

const completa = (paso: number): Evidencia => ({ paso, ruta: "a.ts", simbolo: "f", prueba: "captura.png" });
const todas = Array.from({ length: 29 }, (_, i) => completa(i + 1));

describe("revisarEntrega", () => {
  it("29 completas y sin duplicados → lista", () => {
    expect(revisarEntrega(todas)).toEqual({ lista: true, faltantes: [] });
  });
  it("detecta un paso ausente", () => {
    expect(revisarEntrega(todas.filter(e => e.paso !== 19))).toEqual({ lista: false, faltantes: [19] });
  });
  it("campos con solo espacios cuentan como vacíos", () => {
    expect(revisarEntrega(todas.map(e => (e.paso === 5 ? { ...e, prueba: "   " } : e))).faltantes).toEqual([5]);
  });
  it("duplicados quedan pendientes y los faltantes salen ordenados", () => {
    const resultado = revisarEntrega([...todas.filter(e => e.paso !== 3), completa(20), completa(0), completa(40)]);
    expect(resultado.faltantes).toEqual([3, 20]);
  });
});
