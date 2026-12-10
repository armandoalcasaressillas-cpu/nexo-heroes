import { MisEquipos } from "../../components/MisEquipos";
import { API_NEXO } from "../../lib/config";
import { cargarCatalogoServidor } from "../../lib/catalogoServidor";
import { validarCatalogo, validarMisiones } from "../../../../packages/dominio/estado";

// Equipos y asignaciones guardados en la API. La página (servidor) carga el catálogo
// público para mostrar nombres de héroes y misiones; los datos privados se piden en el
// cliente con el token de la sesión, que nunca pasa por el servidor de Next.
export default async function PaginaMisEquipos() {
  const catalogo = await cargarCatalogoServidor(API_NEXO);
  const heroes = validarCatalogo(catalogo).map(({ id, nombre }) => ({ id, nombre }));
  const misiones = validarMisiones(catalogo).map(({ id, nombre }) => ({ id, nombre }));
  return (
    <main className="pagina">
      <p className="kicker">Operaciones guardadas</p>
      <h1>Mis equipos</h1>
      <MisEquipos heroes={heroes} misiones={misiones} />
    </main>
  );
}
