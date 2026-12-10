import { useEffect, useState } from "react";
import type { Heroe } from "../../../packages/dominio/tipos";
import  {type EstadoCarga, cargando, fallo, listo, estaListo, validarCatalogo } from "../../../packages/dominio/estado";
import { TarjetaHeroe } from "./TarjetaHeroe";

const API = import.meta.env.VITE_API_URL || "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v1";

// Con ?fixture=invalido la app usa un JSON local con un coste escrito como texto,
// para demostrar que la validación lo rechaza y la UI muestra el error.
async function obtenerCatalogo(signal: AbortSignal): Promise<unknown> {
  if (new URLSearchParams(location.search).get("fixture") === "invalido") {
    const modulo = await import("./fixtures/catalogo-invalido.json");
    return modulo.default;
  }
  const r = await fetch(API + "/catalogo", { signal });
  if (!r.ok) throw new Error("No pudimos cargar los héroes");
  return r.json(); // se trata como unknown hasta pasar por Zod
}

export function App() {
  const [catalogo, setCatalogo] = useState<EstadoCarga<Heroe[]>>(cargando());
  const [intento, setIntento] = useState(0);
  const [seleccionado, setSeleccionado] = useState<Heroe | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    setCatalogo(cargando());
    obtenerCatalogo(controller.signal)
      .then(datos => setCatalogo(listo(validarCatalogo(datos))))
      .catch((e: unknown) => {
        if (!controller.signal.aborted) setCatalogo(fallo(e instanceof Error ? e.message : String(e)));
      });
    return () => controller.abort();
  }, [intento]);

  
  
  return <main>
    <header>
      <p>RETO 04 / MI LABORATORIO</p>
      <h1>NEXO · Central de héroes</h1>
      <p>Tu central empieza aquí. Completa cada paso y mira cómo crece.</p>
    </header>
    {catalogo.estado === "cargando" && <p role="status">Buscando héroes…</p>}
    {catalogo.estado === "error" && (
      <div role="alert">
        <p>{catalogo.error}</p>
        <button onClick={() => setIntento(n => n + 1)}>Reintentar</button>
      </div>
    )}
    {estaListo(catalogo) && <>
      <h2>{catalogo.datos.length} héroes disponibles</h2>
      <p role="status" aria-live="polite">
        {seleccionado ? <>Héroe seleccionado: <strong>{seleccionado.nombre}</strong></> : "Aún no has reclutado a ningún héroe."}
      </p>
      <div className="catalogo">
        {catalogo.datos.map(heroe => (
          <TarjetaHeroe
            key={heroe.id}
            heroe={heroe}
            seleccionado={seleccionado?.id === heroe.id}
            onReclutar={setSeleccionado}
          />
        ))}
      </div>
    </>}
  </main>;
}