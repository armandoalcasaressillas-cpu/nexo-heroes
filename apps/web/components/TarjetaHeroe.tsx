"use client";

import type { CSSProperties } from "react";
import type { Heroe } from "../lib/servicios";
import { useEquipo } from "../context/equipo";
import { MAXIMO_INTEGRANTES } from "../../../packages/dominio/equipoReducer";
import { EnlaceHeroe } from "./EnlaceHeroe";
import styles from "./TarjetaHeroe.module.css";

type Props = {
  heroe: Heroe;
  seleccionada?: boolean;
};

const ESTADISTICAS = [
  ["fuerza", "Fuerza"],
  ["inteligencia", "Intelecto"],
  ["velocidad", "Velocidad"],
] as const;

// Posición del personaje en el atlas 6 × 3 (coordenadas desde 0).
function estiloRetrato(arte: NonNullable<Heroe["arte"]>): CSSProperties {
  const x = arte.columnas > 1 ? (arte.columna / (arte.columnas - 1)) * 100 : 0;
  const y = arte.filas > 1 ? (arte.fila / (arte.filas - 1)) * 100 : 0;
  return {
    backgroundImage: `url(${arte.retrato})`,
    backgroundSize: `${arte.columnas * 100}% ${arte.filas * 100}%`,
    backgroundPosition: `${x}% ${y}%`,
  };
}

// Tarjeta de un héroe: recibe los datos por props (no hace peticiones) y usa el
// EquipoContext para reclutar o retirar. Estilos con tokens en el paso 36.
export function TarjetaHeroe({ heroe }: Props) {
  const { ids, despachar } = useEquipo();
  const enEquipo = ids.includes(heroe.id);
  const lleno = ids.length >= MAXIMO_INTEGRANTES;

  return (
    <article className={`${styles.tarjeta} ${enEquipo ? styles.seleccionada : ""}`}>
      {heroe.arte && (
        <div className="retrato-tarjeta" role="img" aria-label={heroe.nombre} style={estiloRetrato(heroe.arte)} />
      )}
      <div className={styles.cuerpo}>
        <small className={styles.rol}>{heroe.rol}</small>
        <h3 className={styles.nombre}>
          <EnlaceHeroe heroe={heroe} />
        </h3>
        <p className="coste-tarjeta">{heroe.coste} créditos</p>
        <dl className="estadisticas-tarjeta">
          {ESTADISTICAS.map(([clave, etiqueta]) => (
            <div key={clave}>
              <dt>{etiqueta}</dt>
              <dd>{heroe[clave]}</dd>
            </div>
          ))}
        </dl>
        {enEquipo ? (
          <button type="button" onClick={() => despachar({ tipo: "retirar", id: heroe.id })}>
            Retirar
          </button>
        ) : (
          <button
            type="button"
            className="boton-primario"
            disabled={lleno}
            onClick={() => despachar({ tipo: "añadir", id: heroe.id })}
          >
            {lleno ? "Equipo completo" : "Reclutar"}
          </button>
        )}
      </div>
    </article>
  );
}
