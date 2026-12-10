// Etiqueta de una misión para la interfaz: "Apagón en el puerto / 100".
// Recibe datos opcionales (la misión puede no estar elegida o venir incompleta).
export function etiquetaMision(mision?: { nombre?: string | null; presupuesto?: number | null }) {
  // Destructuring con optional chaining: si `mision` es undefined, no lanza error.
  const { nombre, presupuesto } = { nombre: mision?.nombre, presupuesto: mision?.presupuesto };
  // Nullish coalescing (??): solo reemplaza null o undefined.
  // Con || un presupuesto 0 se volvería 100 y un nombre "" se volvería "Sin misión".
  return {
    nombre: nombre ?? "Sin misión",
    presupuesto: presupuesto ?? 100,
  };
}

// Texto listo para mostrar, construido a partir de la etiqueta.
export const textoEtiqueta = (mision?: Parameters<typeof etiquetaMision>[0]): string => {
  const { nombre, presupuesto } = etiquetaMision(mision);
  return `${nombre} / ${presupuesto}`;
};
