export type Evidencia = { paso: number; ruta: string; simbolo: string; prueba: string };

// Revisa la ESTRUCTURA del índice de evidencias (pasos 1 a 29). No comprueba que el
// archivo exista ni que la prueba pase: eso lo verifica la docente con el código.
export function revisarEntrega(evidencias: Evidencia[]): { lista: boolean; faltantes: number[] } {
  const lleno = (texto: string) => typeof texto === "string" && texto.trim() !== "";
  const porPaso = new Map<number, Evidencia[]>();
  for (const evidencia of evidencias) {
    if (!Number.isInteger(evidencia.paso) || evidencia.paso < 1 || evidencia.paso > 29) continue; // fuera de rango: se ignora
    porPaso.set(evidencia.paso, [...(porPaso.get(evidencia.paso) ?? []), evidencia]);
  }
  const faltantes: number[] = [];
  for (let paso = 1; paso <= 29; paso++) {
    const lista = porPaso.get(paso) ?? [];
    // Completo solo con EXACTAMENTE una evidencia y los tres campos con texto.
    const completo = lista.length === 1 && lleno(lista[0].ruta) && lleno(lista[0].simbolo) && lleno(lista[0].prueba);
    if (!completo) faltantes.push(paso);
  }
  return { lista: faltantes.length === 0, faltantes };
}
