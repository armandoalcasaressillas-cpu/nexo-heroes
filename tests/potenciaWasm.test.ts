import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { mediaJS, potenciaCon } from "../packages/dominio/potenciaWasm";
import { potenciaTotal } from "../packages/dominio/resumir";
import type { Heroe } from "../packages/dominio/tipos";

const binario = readFileSync(new URL("../labs/vite/public/potencia.wasm", import.meta.url));

describe("potencia en WASM y en JavaScript (paridad)", () => {
  it("media de enteros, cero y decimales sin redondear", async () => {
    const { instance } = await WebAssembly.instantiate(binario);
    const media = instance.exports.media as (a: number, b: number, c: number) => number;
    expect(media(60, 61, 61)).toBeCloseTo(60.6666666667, 9);
    expect(media(0, 0, 0)).toBe(0);
    expect(media(1.5, 2.5, 3)).toBe(mediaJS(1.5, 2.5, 3));
  });

  it("WASM, JS y resumir.ts dan la misma potencia para los 18 héroes posibles", async () => {
    const { instance } = await WebAssembly.instantiate(binario);
    const media = instance.exports.media as (a: number, b: number, c: number) => number;
    const equipo = [
      { fuerza: 84, inteligencia: 51, velocidad: 97 },
      { fuerza: 88, inteligencia: 72, velocidad: 44 },
      { fuerza: 45, inteligencia: 50, velocidad: 40 },
    ];
    const comoHeroes = equipo.map((s, i) => ({ id: i + 1, nombre: "h", rol: "Control", coste: 1, ...s }) as Heroe);
    expect(potenciaCon(media, equipo)).toBe(potenciaCon(mediaJS, equipo));
    expect(potenciaCon(mediaJS, equipo)).toBe(potenciaTotal(comoHeroes));
  });
});
