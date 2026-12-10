"use client";

import { useEffect, useState } from "react";
import { obtenerHeroes, type Heroe, type Pagina } from "../lib/servicios";
import { TarjetaHeroe } from "./TarjetaHeroe";

type Estado =
  | { estado: "cargando" }
  | { estado: "error"; mensaje: string }
  | { estado: "listo"; pagina: Pagina<Heroe> };

// Lista paginada en el CLIENTE con obtenerHeroes(pagina): seis tarjetas por página,
// botones Anterior/Siguiente según previous/next, y carga, error y reintento.
export function HeroesPaginados() {
  const [numero, setNumero] = useState(1);
  const [intento, setIntento] = useState(0);
  const [datos, setDatos] = useState<Estado>({ estado: "cargando" });

  useEffect(() => {
    let vigente = true; // evita que una respuesta vieja pise a la nueva
    obtenerHeroes(numero)
      .then((pagina) => vigente && setDatos({ estado: "listo", pagina }))
      .catch((e: unknown) => vigente && setDatos({ estado: "error", mensaje: e instanceof Error ? e.message : String(e) }));
    return () => {
      vigente = false;
    };
  }, [numero, intento]);

  const ir = (n: number) => {
    setDatos({ estado: "cargando" });
    setNumero(n);
  };

  if (datos.estado === "cargando") return <p role="status">Cargando héroes…</p>;
  if (datos.estado === "error")
    return (
      <div role="alert">
        <p>{datos.mensaje}</p>
        <button
          type="button"
          onClick={() => {
            setDatos({ estado: "cargando" });
            setIntento((n) => n + 1);
          }}
        >
          Reintentar
        </button>
      </div>
    );

  const { pagina } = datos;
  const total = Math.ceil(pagina.count / (pagina.results.length || 1));
  return (
    <>
      <div className="lista-tarjetas">
        {pagina.results.map((heroe) => (
          <TarjetaHeroe key={heroe.id} heroe={heroe} />
        ))}
      </div>
      <nav className="paginacion" aria-label="Páginas de héroes">
        <button type="button" disabled={!pagina.previous} onClick={() => ir(numero - 1)}>
          ← Anterior
        </button>
        <span>
          Página {numero} de {total}
        </span>
        <button type="button" disabled={!pagina.next} onClick={() => ir(numero + 1)}>
          Siguiente →
        </button>
      </nav>
    </>
  );
}
