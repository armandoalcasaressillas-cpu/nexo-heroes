import Link from "next/link";
import { notFound } from "next/navigation";
import { Pendiente } from "../../../components/Pendiente";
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

  return (
    <main className="pagina">
      <Link href="/catalogo">← Volver al catálogo</Link>
      <p className="kicker">{heroe.rol}</p>
      <h1>{heroe.nombre}</h1>
      <p>{heroe.coste} créditos</p>
      <dl>
        {ESTADISTICAS.map(({ clave, etiqueta }) => (
          <div key={clave}>
            <dt>{etiqueta}</dt>
            <dd>{heroe[clave]}</dd>
          </div>
        ))}
      </dl>
      <Pendiente pasos={[36]} titulo="Retrato y estilos">
        Agrega el retrato del atlas con estilos de tokens (paso 36).
      </Pendiente>
    </main>
  );
}
