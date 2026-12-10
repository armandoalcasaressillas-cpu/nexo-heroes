import { type FormEvent, useEffect, useState } from "react";
import { cargarMotor, potenciaCon, type Motor } from "@dominio/potenciaWasm";
import type { Heroe, Rol } from "@dominio/tipos";
import { MAXIMO_INTEGRANTES } from "@dominio/equipoReducer";
import { useEquipo } from "./equipoContexto";
import { leerFiltros, serializarFiltros } from "@dominio/filtros";
import { filtrarPorNombre, filtrarPorRol } from "@dominio/filtrar";
import { cumpleRequisitos, resumirEquipo } from "@dominio/resumir";
import { textoEtiqueta } from "@dominio/etiqueta";
import { sumarCreditos } from "@dominio/reclutar";
import { estaListo } from "@dominio/estado";
import { TarjetaHeroe } from "./TarjetaHeroe";
import { useCatalogo } from "./useCatalogo";

const API = import.meta.env.VITE_API_URL || "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v1";

export function Catalogo() {
  const { catalogo, misiones, reintentar, cancelar } = useCatalogo(API); // estado remoto
  const { ids, dispatch } = useEquipo(); // estado local compartido
  const [misionId, setMisionId] = useState<number | null>(null);
  // Estado de URL: los filtros se leen de ?nombre=…&rol=… al abrir y se escriben al cambiar,
  // así el enlace se puede compartir y sobrevive a una recarga.
  const inicial = leerFiltros(location.search);
  const [busqueda, setBusqueda] = useState(inicial.nombre);
  const [rol, setRol] = useState<Rol | "Todos">(inicial.rol || "Todos");
  const [nombreEquipo, setNombreEquipo] = useState("");
  const [motor, setMotor] = useState<Motor | null>(null);

  // WASM: se carga una vez; si falla, cargarMotor devuelve el motor JavaScript.
  useEffect(() => {
    let vigente = true;
    void cargarMotor().then(m => vigente && setMotor(m));
    return () => {
      vigente = false;
    };
  }, []);
  const [errorNombre, setErrorNombre] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(location.search); // conserva otros parámetros (p. ej. fixture)
    new URLSearchParams(serializarFiltros(busqueda, rol === "Todos" ? "" : rol)).forEach((valor, clave) => {
      if (valor) params.set(clave, valor);
      else params.delete(clave);
    });
    const query = params.toString();
    history.replaceState(null, "", query ? `?${query}` : location.pathname);
  }, [busqueda, rol]);

  // FormData: lee el formulario tal como lo envía el navegador (todo llega como texto).
  function guardarNombre(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const datos = new FormData(evento.currentTarget);
    const nombre = String(datos.get("nombre") ?? "").trim();
    if (nombre.length < 3 || nombre.length > 60) {
      setErrorNombre("El nombre debe tener entre 3 y 60 caracteres.");
      return;
    }
    setErrorNombre("");
    setNombreEquipo(nombre);
  }

  if (catalogo.estado === "cargando") {
    return (
      <div role="status">
        <p>Buscando héroes…</p>
        <button type="button" onClick={cancelar}>
          Cancelar
        </button>
      </div>
    );
  }
  if (catalogo.estado === "error") {
    return (
      <div role="alert">
        <p>{catalogo.error}</p>
        <button type="button" onClick={reintentar}>
          Reintentar
        </button>
      </div>
    );
  }
  if (!estaListo(catalogo)) return null;

  // Los héroes del equipo se DERIVAN de los IDs + el catálogo; no se guardan dos veces.
  const equipo = ids.map(id => catalogo.datos.find(h => h.id === id)).filter((h): h is Heroe => h !== undefined);
  const visibles = filtrarPorRol(filtrarPorNombre(catalogo.datos, busqueda), rol);
  const resumen = resumirEquipo(visibles);
  const mision = misiones.find(m => m.id === misionId);
  const requisitos = mision && cumpleRequisitos(equipo, mision);
  const delEquipo = resumirEquipo(equipo);

  return (
    <>
      <h2>
        {visibles.length} de {catalogo.datos.length} héroes
      </h2>
      <p className="resumen">
        Coste total: <strong>{resumen.coste}</strong> créditos · Potencia: <strong>{resumen.potencia}</strong> · Roles:{" "}
        {resumen.roles.length ? resumen.roles.join(", ") : "ninguno"}
      </p>
      <div className="filtros">
        <label>
          Buscar agente
          <input type="search" value={busqueda} placeholder="Nombre…" onChange={e => setBusqueda(e.target.value)} />
        </label>
        <div role="group" aria-label="Filtrar por rol">
          {(["Todos", "Vanguardia", "Control", "Soporte"] as const).map(opcion => (
            <button key={opcion} type="button" aria-pressed={rol === opcion} onClick={() => setRol(opcion)}>
              {opcion}
            </button>
          ))}
        </div>
      </div>
      <section className="mision" aria-label="Misión">
        <label>
          Misión
          <select value={misionId ?? ""} onChange={e => setMisionId(e.target.value ? Number(e.target.value) : null)}>
            <option value="">Sin misión</option>
            {misiones.map(({ id, nombre }) => (
              <option key={id} value={id}>
                {nombre}
              </option>
            ))}
          </select>
        </label>
        <p>
          <strong>{textoEtiqueta(mision)}</strong> créditos máx.
        </p>
        {mision && requisitos && (
          <ul className="requisitos">
            <li>{requisitos.tamano ? "✓" : "○"} 2–4 héroes</li>
            <li>
              {requisitos.presupuesto ? "✓" : "✗"} Presupuesto {delEquipo.coste} / {mision.presupuesto}
            </li>
            <li>
              {requisitos.objetivo ? "✓" : "○"} Potencia {delEquipo.potencia} / {mision.objetivo}
            </li>
            <li>
              {requisitos.roles ? "✓" : "○"} Roles: {mision.rolesRequeridos.join(" + ")}
            </li>
          </ul>
        )}
      </section>
      <section className="equipo" aria-label="Tu equipo">
        {motor && (
          <p className="motor">
            Potencia ({motor.origen === "wasm" ? "WebAssembly" : "JavaScript, fallback"}):{" "}
            <strong>{potenciaCon(motor.media, equipo)}</strong> · carga {motor.cargaMs.toFixed(1)} ms
            {motor.error && <> · motivo del fallback: {motor.error}</>}
          </p>
        )}
        <h3>
          {nombreEquipo || "Tu equipo"} · {equipo.length}/{MAXIMO_INTEGRANTES}
        </h3>
        <form className="nombre-equipo" onSubmit={guardarNombre} noValidate>
          <label>
            Nombre del equipo
            <input
              name="nombre"
              defaultValue={nombreEquipo}
              aria-invalid={errorNombre ? true : undefined}
              aria-describedby="error-nombre"
            />
          </label>
          <button type="submit">Guardar nombre</button>
          {errorNombre && (
            <p id="error-nombre" role="alert">
              {errorNombre}
            </p>
          )}
        </form>
        <p role="status" aria-live="polite">
          {equipo.length ? (
            <>
              {equipo.map(h => h.nombre).join(", ")} · <strong>{sumarCreditos(...equipo.map(h => h.coste))}</strong>{" "}
              créditos
            </>
          ) : (
            "Aún no has reclutado a ningún héroe."
          )}
        </p>
        {equipo.length > 0 && (
          <button type="button" onClick={() => dispatch({ tipo: "vaciar" })}>
            Vaciar
          </button>
        )}
      </section>
      <div className="catalogo">
        {visibles.length === 0 && <p>Ningún héroe coincide con «{busqueda}».</p>}
        {visibles.map(heroe => (
          <TarjetaHeroe
            key={heroe.id}
            heroe={heroe}
            seleccionado={ids.includes(heroe.id)}
            deshabilitado={ids.length >= MAXIMO_INTEGRANTES}
            onReclutar={h => dispatch({ tipo: "añadir", id: h.id })}
            onRetirar={id => dispatch({ tipo: "retirar", id })}
          />
        ))}
      </div>
    </>
  );
}
