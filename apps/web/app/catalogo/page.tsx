import { CatalogoCliente } from "../../components/CatalogoCliente";
import { Pendiente } from "../../components/Pendiente";
import { API_NEXO } from "../../lib/config";
import { cargarCatalogoServidor } from "../../lib/catalogoServidor";
import { validarCatalogo } from "../../../../packages/dominio/estado";

// SSR + composición con RSC: esta página es un componente de SERVIDOR. Pide el catálogo
// en cada visita (no-store), lo valida y pasa los héroes como props a un componente
// CLIENTE que filtra. Ni fetch ni Zod viajan al navegador: solo el JS de CatalogoCliente.
export default async function Catalogo() {
  const heroes = validarCatalogo(await cargarCatalogoServidor(API_NEXO));
  return (
    <main className="pagina">
      <p className="kicker">Arsenal de héroes</p>
      <h1>Catálogo</h1>
      <CatalogoCliente heroes={heroes} />
      <Pendiente pasos={[17, 25, 36]} titulo="Tarjetas de héroe">
        Reemplaza la lista por tarjetas con retrato y botón Reclutar; usa la caché del paso 25.
      </Pendiente>
    </main>
  );
}
