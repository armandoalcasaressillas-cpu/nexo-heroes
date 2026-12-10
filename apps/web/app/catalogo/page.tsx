import { EnlaceHeroe } from "../../components/EnlaceHeroe";
import { FiltrosCatalogo } from "../../components/FiltrosCatalogo";
import { Pendiente } from "../../components/Pendiente";
import { API_NEXO } from "../../lib/config";
import { validarCatalogo } from "../../../../packages/dominio/estado";

// Catálogo completo. Componente de servidor: los datos se piden aquí, en el servidor,
// y el HTML llega ya con los 18 nombres. Carga mínima del paso 15; el paso 16 la
// reemplaza por cargarCatalogoServidor(API_NEXO).
async function cargarHeroes() {
  const respuesta = await fetch(`${API_NEXO}/catalogo`, { cache: "no-store" });
  if (!respuesta.ok) throw new Error(`No pudimos cargar el catálogo (${respuesta.status})`);
  return validarCatalogo(await respuesta.json());
}

export default async function Catalogo() {
  const heroes = await cargarHeroes();
  return (
    <main className="pagina">
      <p className="kicker">Arsenal de héroes</p>
      <h1>Catálogo</h1>
      <FiltrosCatalogo />
      <ul className="lista-heroes">
        {heroes.map((heroe) => (
          <li key={heroe.id}>
            <EnlaceHeroe heroe={heroe} /> · {heroe.rol} · {heroe.coste} créditos
          </li>
        ))}
      </ul>
      <Pendiente pasos={[16, 17, 25]} titulo="Tarjetas de héroe">
        Reemplaza la lista por {"heroes.map((heroe) => <TarjetaHeroe key={heroe.id} heroe={heroe} />)"} y
        usa cargarCatalogoServidor (paso 16) y la caché del paso 25.
      </Pendiente>
    </main>
  );
}
