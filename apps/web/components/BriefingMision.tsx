"use client";

import { useEffect, useState } from "react";
import { consultarMision, type MisionGraphQL } from "../lib/consultas";

type Estado = { tipo: "cargando" } | { tipo: "error"; mensaje: string } | { tipo: "listo"; mision: MisionGraphQL };

// Briefing de la misión consultado por GraphQL: nombre, lugar y héroes sugeridos.
export function BriefingMision({ misionId }: { misionId: number }) {
  const [estado, setEstado] = useState<Estado>({ tipo: "cargando" });
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    let vigente = true;
    consultarMision(misionId)
      .then(mision => vigente && setEstado({ tipo: "listo", mision }))
      .catch((e: Error) => vigente && setEstado({ tipo: "error", mensaje: e.message }));
    return () => {
      vigente = false;
    };
  }, [misionId, intento]);

  return (
    <section className="briefing" aria-labelledby="titulo-briefing">
      <p className="kicker" id="titulo-briefing">
        Briefing de la misión
      </p>
      {estado.tipo === "cargando" && <p role="status">Consultando la misión…</p>}
      {estado.tipo === "error" && (
        <div role="alert">
          <p>{estado.mensaje}</p>
          <button
            type="button"
            onClick={() => {
              setEstado({ tipo: "cargando" });
              setIntento(n => n + 1);
            }}
          >
            Reintentar
          </button>
        </div>
      )}
      {estado.tipo === "listo" && (
        <>
          <p>
            <strong>{estado.mision.nombre}</strong> · Lugar: {estado.mision.lugar.nombre}
          </p>
          <div className="chips">
            Sugeridos por rol:
            {estado.mision.heroes.map(h => (
              <span key={h.id} className="chip">
                {h.nombre} · {h.rol}
              </span>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
