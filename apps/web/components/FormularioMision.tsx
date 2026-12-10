"use client";

import Link from "next/link";
import { type FormEvent, useState } from "react";
import { useSesion } from "../context/sesion";
import { publicarMision, type EntradaMision, type MisionCreada } from "../lib/misiones";
import type { ErrorApi } from "../lib/autenticacion";

const ROLES = ["Vanguardia", "Control", "Soporte"] as const;

export function FormularioMision({ lugares }: { lugares: { id: number; nombre: string }[] }) {
  const { sesion, limpiarSesion } = useSesion();
  const [estado, setEstado] = useState<
    | { tipo: "inactivo" }
    | { tipo: "enviando" }
    | { tipo: "creada"; mision: MisionCreada }
    | { tipo: "error"; texto: string }
  >({ tipo: "inactivo" });

  if (!sesion) {
    return (
      <p>
        Necesitas una sesión. <Link href="/ingresar">Ingresar</Link>
      </p>
    );
  }
  const token = sesion.token;

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const f = new FormData(evento.currentTarget);
    const datos: EntradaMision = {
      nombre: String(f.get("nombre") ?? "").trim(),
      lugarId: Number(f.get("lugarId")),
      presupuesto: Number(f.get("presupuesto")),
      objetivo: Number(f.get("objetivo")),
      rolesRequeridos: f.getAll("roles").map(String) as EntradaMision["rolesRequeridos"],
    };
    setEstado({ tipo: "enviando" });
    try {
      setEstado({ tipo: "creada", mision: await publicarMision(token, datos) });
    } catch (e) {
      const error = e as Partial<ErrorApi>;
      if (error.status === 401) limpiarSesion();
      const texto =
        error.status === 403
          ? "Acceso denegado: solo una cuenta coordinadora puede publicar misiones."
          : error.status
            ? `Error ${error.status}: ${error.message}`
            : "Sin conexión con la API.";
      setEstado({ tipo: "error", texto });
    }
  }

  return (
    <form onSubmit={enviar} className="formulario-acceso">
      <label>
        Nombre de la misión
        <input name="nombre" required minLength={3} maxLength={60} />
      </label>
      <label>
        Lugar
        <select name="lugarId">
          {lugares.map(l => (
            <option key={l.id} value={l.id}>
              {l.nombre}
            </option>
          ))}
        </select>
      </label>
      <label>
        Presupuesto (1 a 1000)
        <input name="presupuesto" type="number" min={1} max={1000} required />
      </label>
      <label>
        Objetivo de potencia (1 a 400)
        <input name="objetivo" type="number" min={1} max={400} required />
      </label>
      <fieldset>
        <legend>Roles requeridos</legend>
        {ROLES.map(rol => (
          <label key={rol}>
            <input type="checkbox" name="roles" value={rol} /> {rol}
          </label>
        ))}
      </fieldset>
      <button type="submit" className="boton-primario" disabled={estado.tipo === "enviando"}>
        {estado.tipo === "enviando" ? "Publicando…" : "Publicar misión"}
      </button>
      {estado.tipo === "creada" && (
        <p role="status">
          Misión publicada: {estado.mision.nombre} (id {estado.mision.id})
        </p>
      )}
      {estado.tipo === "error" && <p role="alert">{estado.texto}</p>}
    </form>
  );
}
