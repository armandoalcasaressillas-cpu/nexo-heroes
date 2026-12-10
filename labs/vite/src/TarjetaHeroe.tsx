import type { Heroe } from "@dominio/tipos";
import { ESTADISTICAS } from "@dominio/resumir";

type TarjetaHeroeProps = {
  heroe: Heroe;
  seleccionado?: boolean;
  deshabilitado?: boolean;
  onReclutar: (heroe: Heroe) => void;
  onRetirar?: (id: number) => void;
};

// Calcula la posición del personaje dentro del atlas (cuadrícula 6 × 3, coordenadas desde 0).
function estiloRetrato(arte: NonNullable<Heroe["arte"]>) {
  const x = arte.columnas > 1 ? (arte.columna / (arte.columnas - 1)) * 100 : 0;
  const y = arte.filas > 1 ? (arte.fila / (arte.filas - 1)) * 100 : 0;
  return {
    backgroundImage: `url(${arte.retrato})`,
    backgroundSize: `${arte.columnas * 100}% ${arte.filas * 100}%`,
    backgroundPosition: `${x}% ${y}%`,
  };
}

export function TarjetaHeroe({
  heroe,
  seleccionado = false,
  deshabilitado = false,
  onReclutar,
  onRetirar,
}: TarjetaHeroeProps) {
  const { nombre, rol, coste, arte } = heroe;

  return (
    <article className={seleccionado ? "seleccionado" : undefined}>
      {arte && <div className="retrato" role="img" aria-label={nombre} style={estiloRetrato(arte)} />}
      <div className="ficha">
        <small>{rol}</small>
        <h3>{nombre}</h3>
        <p>{coste} créditos</p>
        <dl className="estadisticas">
          {ESTADISTICAS.map(({ clave, etiqueta }) => (
            <div key={clave}>
              <dt>{etiqueta}</dt>
              <dd>{heroe[clave]}</dd>
            </div>
          ))}
        </dl>
        {seleccionado && onRetirar ? (
          <button type="button" onClick={() => onRetirar(heroe.id)}>
            Retirar
          </button>
        ) : (
          <button type="button" disabled={deshabilitado} onClick={() => onReclutar(heroe)}>
            {deshabilitado ? "Equipo completo" : "Reclutar"}
          </button>
        )}
      </div>
    </article>
  );
}
