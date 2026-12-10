import Link from "next/link";
import { notFound } from "next/navigation";
import { obtenerHeroe, type ErrorApi } from "../../../lib/servicios";
import { ESTADISTICAS } from "../../../../../packages/dominio/resumir";

type Props = {
  params: Promise<{ id: string }>;
};

// Expediente de un héroe. Ruta dinámica: funciona al abrirla o recargarla directamente,
// porque el servidor genera el HTML para cualquier id.
export default async function ExpedienteHeroe({ params }: Props) {
  const { id } = await params;
  const numero = Number(id);
  // "abc", "0", "-3" o "1.5" no son IDs válidos: página de no encontrado, sin pedir a la API.
  if (!Number.isInteger(numero) || numero <= 0) notFound();

  // obtenerHeroe (paso 17): GET /heroes/{id}. Un 404 de la API muestra not-found.tsx;
  // cualquier otro error sube a error.tsx con su botón Reintentar.
  const heroe = await obtenerHeroe(numero).catch((e: ErrorApi) => {
    if (e.status === 404) notFound();
    throw e;
  });

  const arte = heroe.arte;
  const retrato = arte
    ? {
        backgroundImage: `url(${arte.retrato})`,
        backgroundSize: `${arte.columnas * 100}% ${arte.filas * 100}%`,
        backgroundPosition: `${(arte.columna / Math.max(arte.columnas - 1, 1)) * 100}% ${(arte.fila / Math.max(arte.filas - 1, 1)) * 100}%`,
      }
    : undefined;

  return (
    <main className="pagina">
      <Link href="/catalogo">← Volver al catálogo</Link>
      <div className="expediente" style={{ marginTop: "var(--espacio-5)" }}>
        {retrato && (
          <div className="retrato-grande" role="img" aria-label={`Retrato de ${heroe.nombre}`} style={retrato} />
        )}
        <div className="superficie">
          <p className="kicker">Expediente · {heroe.rol}</p>
          <h1>{heroe.nombre}</h1>
          <p>{heroe.coste} créditos</p>
          <div className="cifras">
            {ESTADISTICAS.map(({ clave, etiqueta }) => (
              <div key={clave}>
                <strong>{heroe[clave]}</strong>
                <span>{etiqueta}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
