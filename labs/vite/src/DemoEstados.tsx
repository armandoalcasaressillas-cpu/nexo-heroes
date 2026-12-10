import { useState } from "react";
import { EstadoCatalogo, type Props } from "./EstadoCatalogo";

const HEROES_DEMO = [
  { id: 37, nombre: "Raíz" },
  { id: 9, nombre: "Marea" },
  { id: 1, nombre: "Voltaria" },
];

type Caso = "cargando" | "error" | "vacio" | "lista";

// Banco de pruebas visual: cambia las props de EstadoCatalogo para ver sus cuatro estados.
export function DemoEstados() {
  const [caso, setCaso] = useState<Caso>("lista");
  const [mensaje, setMensaje] = useState("Pulsa un héroe con el ratón o con Tab + Enter.");

  const props: Props = {
    estado: caso === "vacio" || caso === "lista" ? "listo" : caso,
    heroes: caso === "lista" ? HEROES_DEMO : [],
    error: "Conexión interrumpida",
    onReintentar: () => setMensaje("onReintentar() llamado"),
    onSeleccionar: id => setMensaje(`onSeleccionar(${id}) llamado`),
  };

  return (
    <section className="demo-estados" aria-labelledby="titulo-demo">
      <h2 id="titulo-demo">Estados del catálogo</h2>
      <div role="group" aria-label="Elegir estado">
        {(["cargando", "error", "vacio", "lista"] as const).map(opcion => (
          <button key={opcion} type="button" aria-pressed={caso === opcion} onClick={() => setCaso(opcion)}>
            {opcion}
          </button>
        ))}
      </div>
      <div className="demo-estados__vista">
        <EstadoCatalogo {...props} />
      </div>
      <p aria-live="polite">
        <small>{mensaje}</small>
      </p>
    </section>
  );
}
