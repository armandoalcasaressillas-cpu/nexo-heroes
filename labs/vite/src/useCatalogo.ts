import { useCallback, useEffect, useRef, useState } from "react";
import { cargarPaginas, conReintento } from "@dominio/cargar";
import { type EstadoCarga, cargando, fallo, listo, validarCatalogo, validarMisiones } from "@dominio/estado";
import type { Heroe, Mision } from "@dominio/tipos";

// Con ?fixture=invalido usa un JSON local con un coste escrito como texto (paso 3).
async function obtenerCatalogo(url: string, signal: AbortSignal): Promise<unknown> {
  if (new URLSearchParams(location.search).get("fixture") === "invalido") {
    const modulo = await import("./fixtures/catalogo-invalido.json");
    return modulo.default;
  }
  // Héroes (3 páginas) y misiones en paralelo con Promise.all (paso 8).
  const [heroes, misiones] = await Promise.all([
    cargarPaginas<unknown>(url + "/heroes", signal),
    cargarPaginas<unknown>(url + "/misiones", signal),
  ]);
  return { heroes, misiones };
}

// Hook propio: encapsula estado, efecto con limpieza, reintento y cancelación.
// Quien lo usa solo recibe datos y acciones; no sabe nada de fetch ni de AbortController.
export function useCatalogo(url: string) {
  const [catalogo, setCatalogo] = useState<EstadoCarga<Heroe[]>>(cargando());
  const [misiones, setMisiones] = useState<Mision[]>([]);
  const [intento, setIntento] = useState(0);
  const controladorRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    controladorRef.current = controller;
    // No se llama setCatalogo(cargando()) aquí: el estado inicial ya es "cargando" y
    // reintentar() lo pone antes de volver a pedir. Así el efecto solo sincroniza con la red.
    conReintento(() => obtenerCatalogo(url, controller.signal))
      .then(datos => {
        setCatalogo(listo(validarCatalogo(datos)));
        setMisiones(validarMisiones(datos));
      })
      .catch((e: unknown) => {
        if (controller.signal.reason === "usuario") setCatalogo(fallo("Carga cancelada. Puedes reintentar."));
        // Si se abortó por desmontaje no se toca el estado: el componente ya no existe.
        else if (!controller.signal.aborted) setCatalogo(fallo(e instanceof Error ? e.message : String(e)));
      });
    // Limpieza: al desmontar o al cambiar url/intento se cancela la petición pendiente.
    return () => controller.abort("desmontado");
  }, [url, intento]);

  // El cambio a "cargando" ocurre en el evento (clic), no dentro del efecto.
  const reintentar = useCallback(() => {
    setCatalogo(cargando());
    setIntento(n => n + 1);
  }, []);
  const cancelar = useCallback(() => controladorRef.current?.abort("usuario"), []);

  return { catalogo, misiones, reintentar, cancelar };
}
