import { useMemo, useRef, useState } from "react";
import { computed, signal } from "@preact/signals-core";
import { useSignals } from "@preact/signals-react/runtime";
import { crearPresupuesto } from "./presupuesto";

// Héroes de muestra (datos del catálogo NEXO) para comparar los dos enfoques con la misma entrada.
const HEROES = [
  { nombre: "Voltaria", coste: 18, media: (45 + 50 + 40) / 3 },
  { nombre: "Órbita", coste: 25, media: (58 + 67 + 59) / 3 },
  { nombre: "Bruma", coste: 39, media: (84 + 51 + 97) / 3 },
  { nombre: "Eco", coste: 38, media: (88 + 72 + 44) / 3 },
];
const LIMITE = 100;

// ── Signals: presupuesto y potencia derivados con computed ─────────────────
const presupuesto = crearPresupuesto(LIMITE);
const medias = signal<number[]>([]);
// Potencia derivada: se recalcula solo cuando cambia `medias`; se redondea la suma al final.
const potenciaSignal = computed(() => Math.round(medias.value.reduce((t, m) => t + m, 0)));

function PanelSignals() {
  useSignals(); // el componente se suscribe a las señales que lee
  const renders = useRef(0);
  renders.current += 1;
  return (
    <section aria-labelledby="t-signals">
      <h2 id="t-signals">Signals</h2>
      <p>
        Disponible: <strong>{presupuesto.disponible.value}</strong> / {LIMITE} · Potencia:{" "}
        <strong>{potenciaSignal.value}</strong>
      </p>
      <div className="botones">
        {HEROES.map((h) => (
          <button
            key={h.nombre}
            type="button"
            onClick={() => {
              medias.value = [...medias.value, h.media];
              presupuesto.añadir(h.coste);
            }}
          >
            Reclutar {h.nombre} ({h.coste})
          </button>
        ))}
        <button
          type="button"
          onClick={() => {
            medias.value = medias.value.slice(1);
            presupuesto.retirar(0);
          }}
        >
          Retirar el primero
        </button>
      </div>
      <p className="medida">Renders de este panel: {renders.current}</p>
    </section>
  );
}

// ── React: mismo cálculo con useState y valores derivados en el render ─────
function PanelReact() {
  const [equipo, setEquipo] = useState<typeof HEROES>([]);
  const renders = useRef(0);
  renders.current += 1;
  const disponible = LIMITE - equipo.reduce((t, h) => t + h.coste, 0);
  const potencia = useMemo(() => Math.round(equipo.reduce((t, h) => t + h.media, 0)), [equipo]);
  return (
    <section aria-labelledby="t-react">
      <h2 id="t-react">React (useState)</h2>
      <p>
        Disponible: <strong>{disponible}</strong> / {LIMITE} · Potencia: <strong>{potencia}</strong>
      </p>
      <div className="botones">
        {HEROES.map((h) => (
          <button key={h.nombre} type="button" onClick={() => setEquipo((e) => [...e, h])}>
            Reclutar {h.nombre} ({h.coste})
          </button>
        ))}
        <button type="button" onClick={() => setEquipo((e) => e.slice(1))}>
          Retirar el primero
        </button>
      </div>
      <p className="medida">Renders de este panel: {renders.current}</p>
    </section>
  );
}

export function App() {
  const [, forzar] = useState(0);
  const rendersApp = useRef(0);
  rendersApp.current += 1;
  return (
    <main>
      <h1>NEXO · Laboratorio de signals</h1>
      <p>
        Mismo presupuesto (100) y misma fórmula de potencia con dos enfoques. Los contadores de renders muestran cuántas
        veces se vuelve a dibujar cada panel.
      </p>
      <PanelSignals />
      <PanelReact />
      <p className="medida">
        Renders de App: {rendersApp.current}{" "}
        <button type="button" onClick={() => forzar((n) => n + 1)}>
          Re-renderizar App
        </button>
      </p>
    </main>
  );
}
