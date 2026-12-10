// Potencia del equipo con WebAssembly y fallback JavaScript (paso 24).
// La media de cada héroe se calcula en WASM (wasm/potencia.wat) o en JS con la MISMA fórmula;
// el redondeo se hace una sola vez, después de sumar las medias.

type Stats = { fuerza: number; inteligencia: number; velocidad: number };
type Media = (fuerza: number, inteligencia: number, velocidad: number) => number;

export const mediaJS: Media = (f, i, v) => (f + i + v) / 3;

export type Motor = { media: Media; origen: "wasm" | "js"; cargaMs: number; error?: string };

// Carga el binario con instantiateStreaming. Si falla (archivo ausente, MIME incorrecto,
// navegador sin WASM), devuelve el motor JavaScript y el motivo, sin romper la app.
export async function cargarMotor(url = "/potencia.wasm"): Promise<Motor> {
  const inicio = performance.now();
  try {
    if (typeof WebAssembly === "undefined") throw new Error("WebAssembly no disponible");
    const { instance } = await WebAssembly.instantiateStreaming(fetch(url));
    const media = instance.exports.media as Media;
    return { media, origen: "wasm", cargaMs: performance.now() - inicio };
  } catch (e) {
    return {
      media: mediaJS,
      origen: "js",
      cargaMs: performance.now() - inicio,
      error: e instanceof Error ? e.message : String(e),
    };
  }
}

export function potenciaCon(media: Media, equipo: Stats[]): number {
  return Math.round(equipo.reduce((total, h) => total + media(h.fuerza, h.inteligencia, h.velocidad), 0));
}
