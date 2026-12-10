"use client";

import { type FormEvent, useState } from "react";
import { useEquipo } from "../context/equipo";
import { useSesion } from "../context/sesion";
import { crearEquipo, type Equipo, type ErrorApi, type Heroe } from "../lib/servicios";
import { Pendiente } from "./Pendiente";

type Props = {
  misionId: number;
  heroes: Heroe[];
};

type Envio = { estado: "inactivo" } | { estado: "enviando" } | { estado: "error"; mensaje: string } | { estado: "guardado"; equipo: Equipo };

// Panel lateral de la formación: el equipo actual y el formulario para guardarlo en la API.
export function PanelEquipo({ misionId, heroes }: Props) {
  const { ids, despachar } = useEquipo();
  const { sesion } = useSesion();
  const [envio, setEnvio] = useState<Envio>({ estado: "inactivo" });
  const integrantes = ids.map((id) => heroes.find((h) => h.id === id)).filter((h): h is Heroe => h !== undefined);

  async function guardar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const nombre = String(new FormData(evento.currentTarget).get("nombre") ?? "").trim();
    setEnvio({ estado: "enviando" });
    try {
      // Sin sesión se envía un token vacío: la API responde 401 y se muestra su mensaje.
      const equipo = await crearEquipo(sesion?.token ?? "", { nombre, integrantes: ids });
      setEnvio({ estado: "guardado", equipo });
    } catch (e) {
      const error = e as Partial<ErrorApi>;
      const prefijo = error.status ? `Error ${error.status}: ` : "Sin conexión: ";
      setEnvio({ estado: "error", mensaje: prefijo + (error.message ?? "No se pudo guardar") });
    }
  }

  return (
    <aside className="panel-equipo" aria-label="Tu equipo">
      <p className="kicker">
        Misión {misionId} · {ids.length} de 4 héroes
      </p>
      {integrantes.length === 0 ? (
        <p>Recluta héroes en la lista.</p>
      ) : (
        <ul>
          {integrantes.map((h) => (
            <li key={h.id}>
              {h.nombre} · {h.coste} cr.{" "}
              <button type="button" onClick={() => despachar({ tipo: "retirar", id: h.id })}>
                Retirar
              </button>
            </li>
          ))}
        </ul>
      )}
      <form onSubmit={guardar}>
        <label>
          Nombre del equipo
          <input name="nombre" required minLength={3} maxLength={60} />
        </label>
        <button type="submit" disabled={envio.estado === "enviando"}>
          {envio.estado === "enviando" ? "Guardando…" : "Guardar equipo"}
        </button>
      </form>
      {envio.estado === "guardado" && (
        <p role="status">
          Equipo guardado: {envio.equipo.nombre} (id {envio.equipo.id}) · coste {envio.equipo.coste} · potencia{" "}
          {envio.equipo.potencia}
        </p>
      )}
      {envio.estado === "error" && <p role="alert">{envio.mensaje}</p>}
      <Pendiente pasos={[5, 20, 21, 22]} titulo="Requisitos, validación y asignación">
        Compara coste, potencia y roles con la misión (paso 5), valida con el formulario del paso 20, interpreta la
        respuesta (paso 21) y asigna con GraphQL (paso 22).
      </Pendiente>
    </aside>
  );
}
