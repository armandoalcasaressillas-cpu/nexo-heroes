import React from "react";
export type Props = {
  estado: "cargando" | "error" | "listo";
  heroes: { id: number; nombre: string }[];
  error?: string;
  onReintentar: () => void;
  onSeleccionar: (id: number) => void;
};

// Componente de presentación: no carga nada, solo dibuja el estado que recibe.
// Así se reutiliza con datos reales o con props inventadas para probar cada caso.
export function EstadoCatalogo(props: Props): React.ReactElement {
  if (props.estado === "cargando") {
    return <p role="status">Cargando héroes…</p>;
  }

  if (props.estado === "error") {
    return (
      <div role="alert">
        <p>{props.error}</p>
        <button type="button" onClick={props.onReintentar}>
          Reintentar
        </button>
      </div>
    );
  }

  // Estado vacío explícito: una lista vacía no debe verse como una pantalla rota.
  if (props.heroes.length === 0) {
    return <p>Sin héroes</p>;
  }

  // <button> nativo: ya es enfocable con Tab y se activa con Enter o Espacio,
  // sin tabIndex ni manejadores de teclado extra.
  return (
    <ul className="estado-catalogo">
      {props.heroes.map(heroe => (
        <li key={heroe.id}>
          <button type="button" onClick={() => props.onSeleccionar(heroe.id)}>
            {heroe.nombre}
          </button>
        </li>
      ))}
    </ul>
  );
}
