import { useState } from "react";
import type { Heroe } from "../../../packages/dominio/tipos";
import { Catalogo } from "./Catalogo";

export function App() {
  // El equipo vive aquí, por encima de Catalogo: sobrevive cuando el catálogo se desmonta.
  const [equipo, setEquipo] = useState<Heroe[]>([]);
  const [mostrarCatalogo, setMostrarCatalogo] = useState(true);

  return <main>
    <header>
      <p>RETO 04 / MI LABORATORIO</p>
      <h1>NEXO · Central de héroes</h1>
      <p>Tu central empieza aquí. Completa cada paso y mira cómo crece.</p>
    </header>
    {/* Desmontar el catálogo durante una carga lenta cancela su petición (limpieza del efecto). */}
    <button type="button" aria-pressed={!mostrarCatalogo} onClick={() => setMostrarCatalogo(v => !v)}>
      {mostrarCatalogo ? "Ocultar catálogo" : "Mostrar catálogo"}
    </button>
    {mostrarCatalogo && <Catalogo equipo={equipo} setEquipo={setEquipo} />}
  </main>;
}
