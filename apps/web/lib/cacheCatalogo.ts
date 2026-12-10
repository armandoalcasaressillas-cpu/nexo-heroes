// Caché en memoria para datos PÚBLICOS (catálogo). No usar con datos privados de sesiones distintas.
// - obtener(): reutiliza el resultado exitoso y también la petición pendiente (deduplicación).
// - invalidar(): la siguiente lectura vuelve a cargar.
// - Un fallo no se guarda: la siguiente llamada reintenta.
// - Si se invalida con una petición en curso, esa respuesta vieja no pisa la caché nueva.
export function crearCacheCatalogo<T>(cargar: () => Promise<T>) {
  let promesa: Promise<T> | null = null;
  let version = 0;

  function obtener(): Promise<T> {
    if (promesa) return promesa;
    const miVersion = version;
    const actual = cargar().catch((error: unknown) => {
      // Solo se descarta si sigue siendo la promesa vigente de esta versión.
      if (version === miVersion && promesa === actual) promesa = null;
      throw error;
    });
    promesa = actual;
    return actual;
  }

  function invalidar(): void {
    version += 1; // cualquier carga anterior queda huérfana: ya no es la promesa vigente
    promesa = null;
  }

  return { obtener, invalidar };
}
