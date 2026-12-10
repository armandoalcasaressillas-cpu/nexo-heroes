import { useState } from "react";
import type { Heroe, Rol } from "../../../packages/dominio/tipos";
import { filtrarPorNombre, filtrarPorRol } from "../../../packages/dominio/filtrar";
import { cumpleRequisitos, resumirEquipo } from "../../../packages/dominio/resumir";
import { textoEtiqueta } from "../../../packages/dominio/etiqueta";
import { MAXIMO_EQUIPO, reclutar, retirar, sumarCreditos } from "../../../packages/dominio/reclutar";
import { estaListo } from "../../../packages/dominio/estado";
import { TarjetaHeroe } from "./TarjetaHeroe";
import { useCatalogo } from "./useCatalogo";

const API = import.meta.env.VITE_API_URL || "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v1";

type CatalogoProps = {
  equipo: Heroe[];
  setEquipo: (cambio: (actual: Heroe[]) => Heroe[]) => void;
};

export function Catalogo({ equipo, setEquipo }: CatalogoProps) {
  const { catalogo, misiones, reintentar, cancelar } = useCatalogo(API);
  const [misionId, setMisionId] = useState<number | null>(null);
  const [busqueda, setBusqueda] = useState("");
  const [rol, setRol] = useState<Rol | "Todos">("Todos");

  if (catalogo.estado === "cargando") {
    return (
      <div role="status">
        <p>Buscando héroes…</p>
        <button type="button" onClick={cancelar}>Cancelar</button>
      </div>
    );
  }
  if (catalogo.estado === "error") {
    return (
      <div role="alert">
        <p>{catalogo.error}</p>
        <button type="button" onClick={reintentar}>Reintentar</button>
      </div>
    );
  }
  if (!estaListo(catalogo)) return null;

  const visibles = filtrarPorRol(filtrarPorNombre(catalogo.datos, busqueda), rol);
  const resumen = resumirEquipo(visibles);
  const mision = misiones.find(m => m.id === misionId);
  const requisitos = mision && cumpleRequisitos(equipo, mision);
  const delEquipo = resumirEquipo(equipo);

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
      {mision && requisitos && (
        <ul className="requisitos">
          <li>{requisitos.tamano ? "✓" : "○"} 2–4 héroes</li>
          <li>{requisitos.presupuesto ? "✓" : "✗"} Presupuesto {delEquipo.coste} / {mision.presupuesto}</li>
          <li>{requisitos.objetivo ? "✓" : "○"} Potencia {delEquipo.potencia} / {mision.objetivo}</li>
          <li>{requisitos.roles ? "✓" : "○"} Roles: {mision.rolesRequeridos.join(" + ")}</li>
        </ul>
      )}
    </section>
    <section className="equipo" aria-label="Tu equipo">
      <h3>Tu equipo · {equipo.length}/{MAXIMO_EQUIPO}</h3>
      <p role="status" aria-live="polite">
        {equipo.length
          ? <>{equipo.map(h => h.nombre).join(", ")} · <strong>{sumarCreditos(...equipo.map(h => h.coste))}</strong> créditos</>
          : "Aún no has reclutado a ningún héroe."}
      </p>
      {equipo.length > 0 && <button type="button" onClick={() => setEquipo(() => [])}>Vaciar</button>}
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
}
