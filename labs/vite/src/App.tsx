import { useEffect, useRef, useState } from "react";
import type { Heroe, Mision, Rol } from "../../../packages/dominio/tipos";
import { filtrarPorNombre, filtrarPorRol } from "../../../packages/dominio/filtrar";
import { cumpleRequisitos, resumirEquipo } from "../../../packages/dominio/resumir";
import { textoEtiqueta } from "../../../packages/dominio/etiqueta";
import { cargarPaginas, conReintento } from "../../../packages/dominio/cargar";
import { MAXIMO_EQUIPO, reclutar, retirar, sumarCreditos } from "../../../packages/dominio/reclutar";
import  {type EstadoCarga, cargando, fallo, listo, estaListo, validarCatalogo, validarMisiones } from "../../../packages/dominio/estado";
import { TarjetaHeroe } from "./TarjetaHeroe";

const API = import.meta.env.VITE_API_URL || "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v1";

// Con ?fixture=invalido la app usa un JSON local con un coste escrito como texto,
// para demostrar que la validación lo rechaza y la UI muestra el error.
async function obtenerCatalogo(signal: AbortSignal): Promise<unknown> {
  if (new URLSearchParams(location.search).get("fixture") === "invalido") {
    const modulo = await import("./fixtures/catalogo-invalido.json");
    return modulo.default;
  }
  // Héroes (3 páginas) y misiones se piden en paralelo con Promise.all.
  const [heroes, misiones] = await Promise.all([
    cargarPaginas<unknown>(API + "/heroes", signal),
    cargarPaginas<unknown>(API + "/misiones", signal),
  ]);
  return { heroes, misiones }; // sigue siendo unknown hasta pasar por Zod
}

export function App() {
  const [catalogo, setCatalogo] = useState<EstadoCarga<Heroe[]>>(cargando());
  const [intento, setIntento] = useState(0);
  const [equipo, setEquipo] = useState<Heroe[]>([]);
  const [misiones, setMisiones] = useState<Mision[]>([]);
  const [misionId, setMisionId] = useState<number | null>(null);
  const [busqueda, setBusqueda] = useState("");
  const [rol, setRol] = useState<Rol | "Todos">("Todos");

  const controladorRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    controladorRef.current = controller;
    setCatalogo(cargando());
    conReintento(() => obtenerCatalogo(controller.signal))
      .then(datos => {
        setCatalogo(listo(validarCatalogo(datos)));
        setMisiones(validarMisiones(datos));
      })
      .catch((e: unknown) => {
        if (controller.signal.reason === "usuario") setCatalogo(fallo("Carga cancelada. Puedes reintentar."));
        else if (!controller.signal.aborted) setCatalogo(fallo(e instanceof Error ? e.message : String(e)));
      });
    return () => controller.abort();
  }, [intento]);

  
  
  return <main>
    <header>
      <p>RETO 04 / MI LABORATORIO</p>
      <h1>NEXO · Central de héroes</h1>
      <p>Tu central empieza aquí. Completa cada paso y mira cómo crece.</p>
    </header>
    {catalogo.estado === "cargando" && (
      <div role="status">
        <p>Buscando héroes…</p>
        <button type="button" onClick={() => controladorRef.current?.abort("usuario")}>Cancelar</button>
      </div>
    )}
    {catalogo.estado === "error" && (
      <div role="alert">
        <p>{catalogo.error}</p>
        <button onClick={() => setIntento(n => n + 1)}>Reintentar</button>
      </div>
    )}
    {estaListo(catalogo) && (() => {
      const visibles = filtrarPorRol(filtrarPorNombre(catalogo.datos, busqueda), rol);
      const resumen = resumirEquipo(visibles);
      const mision = misiones.find(m => m.id === misionId);
      return <>
      <h2>{visibles.length} de {catalogo.datos.length} héroes</h2>
      <p className="resumen">
        Coste total: <strong>{resumen.coste}</strong> créditos · Potencia: <strong>{resumen.potencia}</strong> · Roles: {resumen.roles.length ? resumen.roles.join(", ") : "ninguno"}
      </p>
      <div className="filtros">
        <label>
          Buscar agente
          <input type="search" value={busqueda} placeholder="Nombre…" onChange={e => setBusqueda(e.target.value)} />
        </label>
        <div role="group" aria-label="Filtrar por rol">
          {(["Todos", "Vanguardia", "Control", "Soporte"] as const).map(opcion => (
            <button key={opcion} type="button" aria-pressed={rol === opcion} onClick={() => setRol(opcion)}>{opcion}</button>
          ))}
        </div>
      </div>
      <section className="mision" aria-label="Misión">
        <label>
          Misión
          <select value={misionId ?? ""} onChange={e => setMisionId(e.target.value ? Number(e.target.value) : null)}>
            <option value="">Sin misión</option>
            {misiones.map(({ id, nombre }) => <option key={id} value={id}>{nombre}</option>)}
          </select>
        </label>
        <p><strong>{textoEtiqueta(mision)}</strong> créditos máx.</p>
        {mision && (() => {
          const r = cumpleRequisitos(equipo, mision);
          return <ul className="requisitos">
            <li>{r.tamano ? "✓" : "○"} 2–4 héroes</li>
            <li>{r.presupuesto ? "✓" : "✗"} Presupuesto {resumirEquipo(equipo).coste} / {mision.presupuesto}</li>
            <li>{r.objetivo ? "✓" : "○"} Potencia {resumirEquipo(equipo).potencia} / {mision.objetivo}</li>
            <li>{r.roles ? "✓" : "○"} Roles: {mision.rolesRequeridos.join(" + ")}</li>
          </ul>;
        })()}
      </section>
      <section className="equipo" aria-label="Tu equipo">
        <h3>Tu equipo · {equipo.length}/{MAXIMO_EQUIPO}</h3>
        <p role="status" aria-live="polite">
          {equipo.length
            ? <>{equipo.map(h => h.nombre).join(", ")} · <strong>{sumarCreditos(...equipo.map(h => h.coste))}</strong> créditos</>
            : "Aún no has reclutado a ningún héroe."}
        </p>
        {equipo.length > 0 && <button type="button" onClick={() => setEquipo([])}>Vaciar</button>}
      </section>
      <div className="catalogo">
        {visibles.length === 0 && <p>Ningún héroe coincide con «{busqueda}».</p>}
        {visibles.map(heroe => (
          <TarjetaHeroe
            key={heroe.id}
            heroe={heroe}
            seleccionado={equipo.some(h => h.id === heroe.id)}
            deshabilitado={equipo.length >= MAXIMO_EQUIPO}
            onReclutar={h => setEquipo(actual => reclutar(actual, h))}
            onRetirar={id => setEquipo(actual => retirar(actual, id))}
          />
        ))}
      </div>
      </>;
    })()}
  </main>;
}