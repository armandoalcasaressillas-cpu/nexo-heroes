"use client";

import Link from "next/link";
import { type FormEvent, useCallback, useEffect, useState } from "react";
import { useSesion } from "../context/sesion";
import { useEquipo } from "../context/equipo";
import {
  actualizarAsignacion,
  actualizarEquipo,
  crearAsignacion,
  eliminarAsignacion,
  eliminarEquipo,
  listarAsignaciones,
  listarEquipos,
  obtenerAsignacion,
  obtenerEquipo,
  reemplazarAsignacion,
  reemplazarEquipo,
  type Asignacion,
  type Equipo,
  type ErrorApi,
} from "../lib/operaciones";

type Opcion = { id: number; nombre: string };
type Props = { heroes: Opcion[]; misiones: Opcion[] };
type Datos =
  | { estado: "cargando" }
  | { estado: "error"; mensaje: string }
  | { estado: "listo"; equipos: Equipo[]; asignaciones: Asignacion[] };

// Traduce el status de la API a un mensaje para la persona.
function mensajeDeError(e: unknown): string {
  const error = e as Partial<ErrorApi>;
  switch (error.status) {
    case 400:
      return `Datos no válidos: ${error.message}`;
    case 401:
      return "Tu sesión terminó. Vuelve a ingresar.";
    case 403:
      return "Acceso denegado.";
    case 404:
      return "No encontrado (puede ser de otra cuenta o ya no existe).";
    case 409:
      return `Conflicto: ${error.message}. Si el equipo tiene asignaciones, elimínalas primero.`;
    default:
      return error.status ? `Error ${error.status}: ${error.message}` : "Sin conexión con la API.";
  }
}

// Mis equipos y asignaciones: CRUD completo contra la API docente.
// Regla: después de cada escritura se vuelve a consultar la API, porque el servidor
// recalcula coste, potencia y roles; la lista muestra siempre lo que quedó guardado.
export function MisEquipos({ heroes, misiones }: Props) {
  const { sesion, limpiarSesion } = useSesion();
  const { ids: formacion } = useEquipo();
  const token = sesion?.token ?? "";
  const [datos, setDatos] = useState<Datos>({ estado: "cargando" });
  const [aviso, setAviso] = useState<{ tipo: "ok" | "error"; texto: string } | null>(null);
  const [editando, setEditando] = useState<Equipo | null>(null);
  const [detalle, setDetalle] = useState<Asignacion | null>(null);

  const nombreHeroe = (id: number) => heroes.find(h => h.id === id)?.nombre ?? `#${id}`;
  const nombreMision = (id: number) => misiones.find(m => m.id === id)?.nombre ?? `Misión ${id}`;

  const recargar = useCallback(async () => {
    try {
      const [equipos, asignaciones] = await Promise.all([listarEquipos(token), listarAsignaciones(token)]);
      setDatos({ estado: "listo", equipos, asignaciones });
    } catch (e) {
      if ((e as ErrorApi).status === 401) limpiarSesion();
      setDatos({ estado: "error", mensaje: mensajeDeError(e) });
    }
  }, [token, limpiarSesion]);

  useEffect(() => {
    if (!token) return;
    let vigente = true;
    Promise.all([listarEquipos(token), listarAsignaciones(token)])
      .then(([equipos, asignaciones]) => vigente && setDatos({ estado: "listo", equipos, asignaciones }))
      .catch((e: unknown) => vigente && setDatos({ estado: "error", mensaje: mensajeDeError(e) }));
    return () => {
      vigente = false;
    };
  }, [token]);

  // Ejecuta una escritura, muestra el resultado y vuelve a consultar.
  async function ejecutar(accion: () => Promise<unknown>, exito: string) {
    setAviso(null);
    try {
      await accion();
      setAviso({ tipo: "ok", texto: exito });
      await recargar();
    } catch (e) {
      if ((e as ErrorApi).status === 401) limpiarSesion();
      setAviso({ tipo: "error", texto: mensajeDeError(e) });
    }
  }

  if (!sesion) {
    return (
      <p>
        Necesitas una sesión para ver tus equipos. <Link href="/ingresar">Ingresar</Link>
      </p>
    );
  }
  if (datos.estado === "cargando") return <p role="status">Cargando tus equipos…</p>;
  if (datos.estado === "error")
    return (
      <div role="alert">
        <p>{datos.mensaje}</p>
        <button
          type="button"
          onClick={() => {
            setDatos({ estado: "cargando" });
            void recargar();
          }}
        >
          Reintentar
        </button>
      </div>
    );

  const { equipos, asignaciones } = datos;

  async function abrirEdicion(id: number) {
    try {
      setEditando(await obtenerEquipo(token, id)); // GET /equipos/{id}: datos frescos antes de editar
    } catch (e) {
      setAviso({ tipo: "error", texto: mensajeDeError(e) });
    }
  }

  function guardarNombre(evento: FormEvent<HTMLFormElement>, equipo: Equipo) {
    evento.preventDefault();
    const nombre = String(new FormData(evento.currentTarget).get("nombre") ?? "").trim();
    setEditando(null);
    void ejecutar(() => actualizarEquipo(token, equipo.id, { nombre }), "Nombre actualizado");
  }

  function asignar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const datosForm = new FormData(evento.currentTarget);
    const equipoId = Number(datosForm.get("equipoId"));
    const misionId = Number(datosForm.get("misionId"));
    void ejecutar(() => crearAsignacion(token, { equipoId, misionId }), "Asignación creada");
  }

  function guardarAsignacion(evento: FormEvent<HTMLFormElement>, actual: Asignacion) {
    evento.preventDefault();
    const datosForm = new FormData(evento.currentTarget);
    const equipoId = Number(datosForm.get("equipoId"));
    const misionId = Number(datosForm.get("misionId"));
    // Solo cambió la misión → PATCH con ese campo. Cambió el equipo → PUT con ambos.
    const accion =
      equipoId === actual.equipoId
        ? () => actualizarAsignacion(token, actual.id, { misionId })
        : () => reemplazarAsignacion(token, actual.id, { equipoId, misionId });
    void ejecutar(accion, "Asignación actualizada");
  }

  return (
    <>
      {aviso && <p role={aviso.tipo === "ok" ? "status" : "alert"}>{aviso.texto}</p>}

      <section aria-labelledby="titulo-equipos">
        <h2 id="titulo-equipos">Equipos ({equipos.length})</h2>
        {equipos.length === 0 ? (
          <p>
            Aún no tienes equipos. <Link href="/formacion/1">Forma uno</Link>.
          </p>
        ) : (
          <ul className="lista-equipos">
            {equipos.map(equipo => (
              <li key={equipo.id}>
                <strong>{equipo.nombre}</strong> · {equipo.integrantes.map(nombreHeroe).join(", ")} · coste{" "}
                {equipo.coste} · potencia {equipo.potencia} · {equipo.roles.join(", ")}
                {editando?.id === equipo.id ? (
                  <form onSubmit={e => guardarNombre(e, equipo)}>
                    <label>
                      Nombre del equipo
                      <input name="nombre" defaultValue={editando.nombre} required minLength={3} maxLength={60} />
                    </label>
                    <button type="submit">Guardar cambios</button>
                    <button type="button" onClick={() => setEditando(null)}>
                      Cancelar
                    </button>
                  </form>
                ) : (
                  <div className="acciones">
                    <button type="button" onClick={() => abrirEdicion(equipo.id)}>
                      Editar
                    </button>
                    <button
                      type="button"
                      disabled={formacion.length < 2}
                      title="Reemplaza los integrantes por los héroes de la formación actual"
                      onClick={() =>
                        ejecutar(
                          () => reemplazarEquipo(token, equipo.id, { nombre: equipo.nombre, integrantes: formacion }),
                          "Integrantes reemplazados",
                        )
                      }
                    >
                      Usar formación actual
                    </button>
                    <button
                      type="button"
                      onClick={() => ejecutar(() => eliminarEquipo(token, equipo.id), "Equipo eliminado")}
                    >
                      Eliminar
                    </button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="titulo-asignaciones">
        <h2 id="titulo-asignaciones">Asignaciones ({asignaciones.length})</h2>
        {equipos.length > 0 && (
          <form onSubmit={asignar} className="acciones">
            <label>
              Equipo
              <select name="equipoId">
                {equipos.map(e => (
                  <option key={e.id} value={e.id}>
                    {e.nombre}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Misión
              <select name="misionId">
                {misiones.map(m => (
                  <option key={m.id} value={m.id}>
                    {m.nombre}
                  </option>
                ))}
              </select>
            </label>
            <button type="submit">Asignar</button>
          </form>
        )}
        {asignaciones.length === 0 ? (
          <p>Sin asignaciones.</p>
        ) : (
          <ul className="lista-asignaciones">
            {asignaciones.map(a => (
              <li key={a.id}>
                <form onSubmit={e => guardarAsignacion(e, a)} className="acciones">
                  <label>
                    Equipo
                    <select name="equipoId" defaultValue={a.equipoId}>
                      {equipos.map(e => (
                        <option key={e.id} value={e.id}>
                          {e.nombre}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Misión
                    <select name="misionId" defaultValue={a.misionId}>
                      {misiones.map(m => (
                        <option key={m.id} value={m.id}>
                          {m.nombre}
                        </option>
                      ))}
                    </select>
                  </label>
                  <button type="submit">Guardar asignación</button>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        setDetalle(await obtenerAsignacion(token, a.id));
                      } catch (e) {
                        setAviso({ tipo: "error", texto: mensajeDeError(e) });
                      }
                    }}
                  >
                    Ver
                  </button>
                  <button
                    type="button"
                    onClick={() => ejecutar(() => eliminarAsignacion(token, a.id), "Asignación eliminada")}
                  >
                    Quitar asignación
                  </button>
                </form>
                {detalle?.id === a.id && (
                  <p>
                    Asignación {detalle.id}: equipo {detalle.equipoId} → {nombreMision(detalle.misionId)}
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
