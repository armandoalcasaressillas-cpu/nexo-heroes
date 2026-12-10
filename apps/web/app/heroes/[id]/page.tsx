import Link from "next/link";
import { notFound } from "next/navigation";
import { Pendiente } from "../../../components/Pendiente";
import { API_NEXO } from "../../../lib/config";
import { heroeSchema } from "../../../../../packages/dominio/estado";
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

  const respuesta = await fetch(`${API_NEXO}/heroes/${numero}`, { cache: "no-store" });
  if (respuesta.status === 404) notFound();
  if (!respuesta.ok) throw new Error(`No pudimos cargar el héroe (${respuesta.status})`);
  const resultado = heroeSchema.safeParse(await respuesta.json());
  if (!resultado.success) throw new Error("Respuesta inválida de la API");
  const heroe = resultado.data;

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
      <Pendiente pasos={[17, 36]} titulo="Expediente completo">
        Usa obtenerHeroe(Number(id)) del paso 17 y agrega el retrato del atlas con estilos de tokens (paso 36).
      </Pendiente>
    </main>
  );
}
