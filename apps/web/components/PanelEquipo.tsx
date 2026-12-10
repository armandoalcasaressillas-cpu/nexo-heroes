"use client";

import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEquipo } from "../context/equipo";
import { useSesion } from "../context/sesion";
import { crearEquipo, type Equipo, type ErrorApi } from "../lib/servicios";
import { interpretarEquipo } from "../lib/respuestaEquipo";
import { asignarEquipo, type ErrorGraphQL } from "../lib/consultas";
import type { DatosEquipo } from "../lib/formulario";
import { esquemaParaMision } from "../lib/esquemaMision";
import type { Heroe, Mision } from "../../../packages/dominio/tipos";
import { costeTotal, potenciaTotal } from "../../../packages/dominio/resumir";
import { normalizarIds } from "../../../packages/dominio/normalizarIds";

type Props = {
  misionId: number;
  mision: Mision;
  heroes: Heroe[];
};

// Panel de la formación: React Hook Form + Zod. Los integrantes son campos dinámicos
// (aparecen y desaparecen al reclutar o retirar) y las reglas de la misión se validan
// antes de enviar. Los errores del servidor se muestran aparte de los de cada campo.
export function PanelEquipo({ misionId, mision, heroes }: Props) {
  const { ids, despachar } = useEquipo();
  const { sesion, limpiarSesion } = useSesion();
  const [guardado, setGuardado] = useState<Equipo | null>(null);
  const [asignacion, setAsignacion] = useState<{ tipo: "ok" | "error"; texto: string } | null>(null);
  const [asignando, setAsignando] = useState(false);
  const [importacion, setImportacion] = useState("");

  // Paso 26: importar una selección pegada como JSON (por ejemplo [2, 9]). normalizarIds
  // descarta lo que no es un ID válido; el formulario sigue validando con Zod aparte.
  function importar(texto: string) {
    let valor: unknown;
    try {
      valor = JSON.parse(texto);
    } catch {
      setImportacion("No es JSON válido. Ejemplo: [2, 9]");
      return;
    }
    const validos = normalizarIds(valor).filter(id => heroes.some(h => h.id === id));
    despachar({ tipo: "vaciar" });
    validos.forEach(id => despachar({ tipo: "añadir", id }));
    setImportacion(`Importados: ${validos.join(", ") || "ninguno"} (máximo 4)`);
  }

  // Mutación GraphQL asignarEquipo con el equipo recién guardado y esta misión.
  async function asignar() {
    if (!guardado || !sesion) return;
    setAsignando(true);
    setAsignacion(null);
    try {
      const a = await asignarEquipo(sesion.token, { equipoId: guardado.id, misionId });
      setAsignacion({ tipo: "ok", texto: `Asignación ${a.id} creada: equipo ${a.equipoId} → misión ${a.misionId}` });
    } catch (e) {
      const error = e as ErrorGraphQL;
      if (error.status === 401) limpiarSesion();
      setAsignacion({ tipo: "error", texto: `${error.status ? `Error ${error.status}: ` : ""}${error.message}` });
    } finally {
      setAsignando(false);
    }
  }
  const esquema = useMemo(() => esquemaParaMision(heroes, mision), [heroes, mision]);

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    formState: { errors, isSubmitting, isSubmitted },
  } = useForm<DatosEquipo>({
    resolver: zodResolver(esquema),
    defaultValues: { nombre: "", integrantes: [] },
  });

  // El Context del equipo es la fuente de los integrantes; el formulario los refleja.
  useEffect(() => {
    setValue("integrantes", ids, { shouldValidate: isSubmitted });
  }, [ids, setValue, isSubmitted]);

  const integrantes = ids.map(id => heroes.find(h => h.id === id)).filter((h): h is Heroe => h !== undefined);

  // Solo se llama con datos que pasaron Zod (success: true).
  async function enviar(datos: DatosEquipo) {
    setGuardado(null);
    try {
      const respuesta: unknown = await crearEquipo(sesion?.token ?? "", datos);
      const resultado = interpretarEquipo(respuesta);
      if (!resultado.ok) {
        setError("root.servidor", { message: `Formato: ${resultado.error}` });
        return;
      }
      setGuardado(resultado.equipo);
    } catch (e) {
      const error = e as Partial<ErrorApi>;
      if (error.status === 401) limpiarSesion();
      const texto =
        error.status === 401
          ? "Inicia sesión para guardar el equipo."
          : error.status
            ? `Error ${error.status}: ${error.message}`
            : "Sin conexión con la API.";
      setError("root.servidor", { message: texto });
    }
  }

  return (
    <aside className="panel-equipo" aria-label="Tu equipo">
      <p className="kicker">
        Misión {misionId} · {ids.length} de 4 héroes
      </p>
      <p className="cifras-panel">
        Presupuesto {costeTotal(integrantes)} / {mision.presupuesto} · Potencia {potenciaTotal(integrantes)} /{" "}
        {mision.objetivo} · Roles: {mision.rolesRequeridos.join(" + ")}
      </p>

      <details className="importar">
        <summary>Importar selección</summary>
        <label>
          IDs en JSON
          <input
            placeholder="[2, 9]"
            onKeyDown={e => {
              if (e.key === "Enter") {
                e.preventDefault();
                importar(e.currentTarget.value);
              }
            }}
          />
        </label>
        {importacion && <p role="status">{importacion}</p>}
      </details>

      <form onSubmit={handleSubmit(enviar)} noValidate>
        <label>
          Nombre del equipo
          <input
            {...register("nombre")}
            aria-invalid={errors.nombre ? true : undefined}
            aria-describedby="error-nombre"
          />
        </label>
        {errors.nombre && (
          <p id="error-nombre" className="error-campo">
            {errors.nombre.message}
          </p>
        )}

        <fieldset aria-describedby="error-integrantes">
          <legend>Integrantes</legend>
          {integrantes.length === 0 && <p>Recluta héroes en la lista.</p>}
          {integrantes.map(h => (
            <div key={h.id} className="integrante">
              <span>
                {h.nombre} · {h.rol} · {h.coste} cr.
              </span>
              <button type="button" onClick={() => despachar({ tipo: "retirar", id: h.id })}>
                Retirar
              </button>
            </div>
          ))}
        </fieldset>
        {errors.integrantes && (
          <p id="error-integrantes" className="error-campo">
            {errors.integrantes.message ?? errors.integrantes.root?.message}
          </p>
        )}

        <button type="submit" className="boton-primario" disabled={isSubmitting}>
          {isSubmitting ? "Guardando…" : "Guardar equipo"}
        </button>
      </form>

      {guardado && (
        <p role="status">
          Equipo guardado: {guardado.nombre} (id {guardado.id}) · coste {guardado.coste} · potencia {guardado.potencia}
        </p>
      )}
      {guardado && (
        <button type="button" onClick={asignar} disabled={asignando}>
          {asignando ? "Asignando…" : asignacion?.tipo === "error" ? "Reintentar asignar" : "Asignar a esta misión"}
        </button>
      )}
      {asignacion && <p role={asignacion.tipo === "ok" ? "status" : "alert"}>{asignacion.texto}</p>}
      {errors.root?.servidor && <p role="alert">{errors.root.servidor.message}</p>}
    </aside>
  );
}
