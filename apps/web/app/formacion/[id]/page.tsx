import Link from "next/link";
import { notFound } from "next/navigation";
import { BriefingMision } from "../../../components/BriefingMision";
import { HeroesPaginados } from "../../../components/HeroesPaginados";
import { PanelEquipo } from "../../../components/PanelEquipo";
import { API_NEXO } from "../../../lib/config";
import { cargarCatalogoServidor } from "../../../lib/catalogoServidor";
import { validarCatalogo, validarMisiones } from "../../../../../packages/dominio/estado";

type Props = {
  params: Promise<{ id: string }>;
};

// Formación de un equipo para una misión. La clase tema-formacion cambia el acento a
// dorado en todo lo que está dentro (paso 31), sin estilos nuevos en los componentes.
export default async function Formacion({ params }: Props) {
  const { id } = await params;
  const misionId = Number(id);
  if (!Number.isInteger(misionId) || misionId <= 0) notFound();
  // El panel necesita los datos de todos los héroes para mostrar los reclutados de cualquier página.
  const catalogo = await cargarCatalogoServidor(API_NEXO);
  const heroes = validarCatalogo(catalogo);
  const mision = validarMisiones(catalogo).find(m => m.id === misionId);
  if (!mision) notFound();
  return (
    <main className="pagina tema-formacion">
      <Link href="/">← Volver a la campaña</Link>
      <p className="kicker">Cuartel de operaciones</p>
      <h1>{mision.nombre}</h1>
      <BriefingMision misionId={misionId} />
      <div className="dos-columnas">
        <section aria-label="Héroes disponibles">
          <HeroesPaginados />
        </section>
        <PanelEquipo misionId={misionId} mision={mision} heroes={heroes} />
      </div>
    </main>
  );
}
