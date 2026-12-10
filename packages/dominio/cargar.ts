// Carga asíncrona del catálogo: fetch + comprobación de estado + cancelación.

export type Pagina<T> = { count: number; next: string | null; previous: string | null; results: T[] };

// Pide una URL y devuelve su JSON. Propaga `signal` para poder cancelarla.
// fetch NO rechaza con 404 o 500: hay que revisar response.ok a mano.
export async function cargarJSON<T>(url: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(url, { signal });
  if (!response.ok) {
    const error = new Error(`Error ${response.status} al cargar ${url}`) as Error & { status: number };
    error.status = response.status;
    throw error;
  }
  return (await response.json()) as T;
}

// Recorre una colección paginada: pide la página 1, calcula cuántas hay y pide
// el resto EN PARALELO con Promise.all. Si una falla o se cancela, falla todo.
export async function cargarPaginas<T>(url: string, signal?: AbortSignal): Promise<T[]> {
  const primera = await cargarJSON<Pagina<T>>(url, signal);
  const porPagina = primera.results.length || 1;
  const total = Math.ceil(primera.count / porPagina);
  const separador = url.includes("?") ? "&" : "?";
  const resto = await Promise.all(
    Array.from({ length: Math.max(total - 1, 0) }, (_, i) =>
      cargarJSON<Pagina<T>>(`${url}${separador}pagina=${i + 2}`, signal),
    ),
  );
  return [primera, ...resto].flatMap(pagina => pagina.results);
}

// Reintenta una operación que falla, esperando cada vez más (300 ms, 600 ms…).
// Una cancelación no se reintenta: si el usuario canceló, se respeta.
export async function conReintento<T>(operacion: () => Promise<T>, intentos = 3, esperaMs = 300): Promise<T> {
  try {
    return await operacion();
  } catch (error) {
    const cancelado = error instanceof DOMException && error.name === "AbortError";
    if (cancelado || intentos <= 1) throw error;
    await new Promise(resolver => setTimeout(resolver, esperaMs));
    return conReintento(operacion, intentos - 1, esperaMs * 2);
  }
}
