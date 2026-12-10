// Normaliza una lista de IDs que llega de fuera (por ejemplo, una selección importada).
// Propuesta de IA rechazada: valor.map(Number).filter(Boolean)
//  - convierte "2" y true en números (2 y 1): acepta datos que no eran IDs;
//  - deja pasar negativos y decimales (-3, 1.5 son "truthy");
//  - no elimina duplicados;
//  - lanza si `valor` no es un array.
export function normalizarIds(valor: unknown): number[] {
  if (!Array.isArray(valor)) return [];
  const vistos = new Set<number>();
  for (const elemento of valor) {
    if (typeof elemento === "number" && Number.isInteger(elemento) && elemento > 0) vistos.add(elemento);
  }
  return [...vistos]; // Set conserva el orden de primera aparición; la entrada no se modifica
}
