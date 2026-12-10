import Link from "next/link";
import { notFound } from "next/navigation";
import { HeroesPaginados } from "../../../components/HeroesPaginados";
import { PanelEquipo } from "../../../components/PanelEquipo";
import { Pendiente } from "../../../components/Pendiente";
import { API_NEXO } from "../../../lib/config";
import { cargarCatalogoServidor } from "../../../lib/catalogoServidor";
import { validarCatalogo } from "../../../../../packages/dominio/estado";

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
  const heroes = validarCatalogo(await cargarCatalogoServidor(API_NEXO));
  return (
    <main className="pagina tema-formacion">
      <Link href="/">← Volver a la campaña</Link>
      <p className="kicker">Cuartel de operaciones</p>
      <h1>Formación · misión {id}</h1>
      <Pendiente pasos={[22, 12]} titulo="Briefing de la misión">
        Consulta la misión con consultarMision(misionId) por GraphQL (paso 22) y muestra nombre, lugar, presupuesto,
        objetivo y roles en un diálogo accesible.
      </Pendiente>
      <div className="dos-columnas">
        <section aria-label="Héroes disponibles">
          <HeroesPaginados />
        </section>
        <PanelEquipo misionId={misionId} heroes={heroes} />
      </div>
    </main>
  );
}
