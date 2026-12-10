import React from "react";

// Ruta de detalle de un héroe. Solo acepta IDs enteros positivos:
// 0, negativos, decimales o NaN lanzan Error en vez de producir /heroes/0 o /heroes/1.5.
export function rutaHeroe(id: number): string {
  if (!Number.isInteger(id) || id <= 0) {
    throw new Error(`ID de héroe inválido: ${id}`);
  }
  return `/heroes/${id}`;
}

// Enlace al detalle. En el checkpoint del taller es un <a>; puede migrarse a next/link.
export function EnlaceHeroe({ heroe }: { heroe: { id: number; nombre: string } }): React.ReactElement {
  return <a href={rutaHeroe(heroe.id)}>{heroe.nombre}</a>;
}
