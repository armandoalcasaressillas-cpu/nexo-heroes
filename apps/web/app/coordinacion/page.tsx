import { FormularioMision } from "../../components/FormularioMision";
import { Pendiente } from "../../components/Pendiente";
import { API_NEXO } from "../../lib/config";
import { cargarCatalogoServidor } from "../../lib/catalogoServidor";

// Vista de coordinación. La cabecera solo enlaza aquí si el rol es coordinador, pero
// la API verifica el permiso: un operador que entre por la URL recibe 403.
export default async function Coordinacion() {
  const catalogo = (await cargarCatalogoServidor(API_NEXO)) as { lugares?: { id: number; nombre: string }[] };
  const lugares = Array.isArray(catalogo.lugares) ? catalogo.lugares.map(({ id, nombre }) => ({ id, nombre })) : [];
  return (
    <main className="pagina">
      <p className="kicker">Vista de coordinación</p>
      <h1>Publicar misión</h1>
      <FormularioMision lugares={lugares} />
      <Pendiente pasos={[20]} titulo="Validación por campo">
        Valida con Zod y muestra los errores junto a cada campo (paso 20).
      </Pendiente>
    </main>
  );
}
