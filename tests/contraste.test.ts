import { describe, expect, it } from "vitest";
import { contraste, cumpleAA } from "../packages/estilos/contraste";

// Valores de packages/estilos/primitivos.css
const fondo = "#0c181a";
const superficie = "#142426";
const texto = "#eef1e8";
const textoSuave = "#c0d0c6";
const textoTenue = "#a4b5b3";
const lima = "#c9ee85";
const oro = "#dfc48a";
const sobreAcento = "#142320";
const borde = "#304243";

describe("contraste de la paleta NEXO (WCAG AA)", () => {
  it("texto, texto suave y texto tenue sobre la superficie", () => {
    expect(cumpleAA(texto, superficie)).toBe(true);
    expect(cumpleAA(textoSuave, superficie)).toBe(true);
    expect(cumpleAA(textoTenue, superficie)).toBe(true);
  });
  it("acentos lima y oro sobre el fondo", () => {
    expect(contraste(lima, fondo)).toBe(13.82);
    expect(cumpleAA(oro, fondo)).toBe(true);
  });
  it("texto sobre el acento (lima y oro)", () => {
    expect(cumpleAA(sobreAcento, lima)).toBe(true);
    expect(cumpleAA(sobreAcento, oro)).toBe(true);
  });
  it("el borde suave no sirve para delimitar campos (1.71): por eso usan --color-borde-fuerte", () => {
    expect(contraste(borde, fondo)).toBe(1.71);
    expect(contraste("#6d897a", fondo)).toBeGreaterThanOrEqual(3);
  });
  it("rechaza colores que no son #rrggbb", () => {
    expect(() => contraste("#fff", "#000000")).toThrow();
  });
});
