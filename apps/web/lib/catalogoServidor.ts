// Carga del catálogo en el SERVIDOR (componentes de servidor de Next.js).
// cache: "no-store" → cada petición a la página vuelve a pedir el catálogo (SSR dinámico);
// sin esa opción Next podría reutilizar el resultado como si fuera un dato estático.
export async function cargarCatalogoServidor(api: string): Promise<unknown> {
  const base = api.replace(/\/+$/, ""); // "…/v2/" y "…/v2" producen la misma URL
  const respuesta = await fetch(`${base}/catalogo`, { cache: "no-store" });
  if (!respuesta.ok) {
    const error = new Error(`No pudimos cargar el catálogo (HTTP ${respuesta.status})`) as Error & { status: number };
    error.status = respuesta.status;
    throw error;
  }
  // Un fallo de red rechaza el fetch de arriba y se propaga tal cual.
  return respuesta.json();
}
