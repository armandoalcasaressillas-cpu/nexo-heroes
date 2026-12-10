import type { Metadata } from "next";

export const metadata: Metadata = { title: "El reto · NEXO" };

// SSG: página informativa sin datos dinámicos. Next.js la genera UNA vez en `npm run build`
// (aparece como ○ Static en la salida) y la sirve como HTML ya hecho. No hidrata nada propio.
export default function Reto() {
  return (
    <main className="pagina">
      <p className="kicker">Protocolo amanecer</p>
      <h1>Las reglas de un equipo</h1>
      <ul>
        <li>Entre 2 y 4 héroes distintos.</li>
        <li>El coste total no supera el presupuesto de la misión.</li>
        <li>Debe cubrir todos los roles requeridos.</li>
        <li>
          Potencia = redondear la suma de (fuerza + inteligencia + velocidad) / 3 de sus integrantes, y debe alcanzar el
          objetivo de la misión.
        </li>
      </ul>
    </main>
  );
}
