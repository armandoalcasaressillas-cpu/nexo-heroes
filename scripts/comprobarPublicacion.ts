// Prueba de humo de la publicación: ¿responden el frontend publicado y la API docente?
// Se ejecuta con Node (no en el navegador) para no depender del CORS del frontend.

async function estado(url: string): Promise<number | null> {
  try {
    const respuesta = await fetch(url, { cache: "no-store" });
    return respuesta.status;
  } catch {
    return null; // fallo de red: no hay status
  }
}

export async function comprobarPublicacion(
  frontend: string,
  api: string,
): Promise<{ lista: boolean; frontend: number | null; api: number | null }> {
  const base = (url: string) => url.replace(/\/+$/, "");
  // Las dos en paralelo: si una falla por red, la otra se comprueba igual.
  const [statusFrontend, statusApi] = await Promise.all([
    estado(`${base(frontend)}/catalogo`),
    estado(`${base(api)}/salud`),
  ]);
  return { lista: statusFrontend === 200 && statusApi === 200, frontend: statusFrontend, api: statusApi };
}
