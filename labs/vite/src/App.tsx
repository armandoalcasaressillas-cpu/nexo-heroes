import { useState } from "react";
import { Catalogo } from "./Catalogo";
import { EquipoProvider } from "./EquipoContext";
import { DemoEstados } from "./DemoEstados";

export function App() {
  const [mostrarCatalogo, setMostrarCatalogo] = useState(true);

  return (
    <EquipoProvider>
      <main>
        <header>
          <p>RETO 04 / MI LABORATORIO · {import.meta.env.VITE_AMBIENTE ?? "sin ambiente"}</p>
          <h1>NEXO · Central de héroes</h1>
          <p>Tu central empieza aquí. Completa cada paso y mira cómo crece.</p>
        </header>
        {/* Desmontar el catálogo durante una carga lenta cancela su petición (limpieza del efecto).
          El equipo vive en el Provider, por encima: se conserva al desmontar. */}
        <button type="button" aria-pressed={!mostrarCatalogo} onClick={() => setMostrarCatalogo(v => !v)}>
          {mostrarCatalogo ? "Ocultar catálogo" : "Mostrar catálogo"}
        </button>
        <DemoEstados />
        {mostrarCatalogo && <Catalogo />}
      </main>
    </EquipoProvider>
  );
}
