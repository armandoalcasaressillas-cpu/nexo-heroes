"use client";

import { Suspense } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { Heroe, Rol } from "../../../packages/dominio/tipos";
import { filtrarPorNombre, filtrarPorRol } from "../../../packages/dominio/filtrar";
import { leerFiltros, serializarFiltros } from "../../../packages/dominio/filtros";
import { EnlaceHeroe } from "./EnlaceHeroe";

const ROLES = ["Todos", "Vanguardia", "Control", "Soporte"] as const;

// Componente CLIENTE: recibe los héroes ya cargados por el servidor (props serializadas)
// y solo se encarga de filtrar. El filtro vive en la URL (?nombre=…&rol=…) para compartirlo.
function Filtrable({ heroes }: { heroes: Heroe[] }) {
  const parametros = useSearchParams();
  const router = useRouter();
  const ruta = usePathname();
  const { nombre, rol } = leerFiltros(parametros.toString());

  const cambiar = (nuevoNombre: string, nuevoRol: Rol | "") => {
    const query = new URLSearchParams(serializarFiltros(nuevoNombre, nuevoRol));
    if (!nuevoNombre) query.delete("nombre");
    if (!nuevoRol) query.delete("rol");
    const texto = query.toString();
    router.replace(texto ? `${ruta}?${texto}` : ruta, { scroll: false });
  };

  const visibles = filtrarPorRol(filtrarPorNombre(heroes, nombre), rol || "Todos");

  return (
    <>
      <div className="filtros">
        <label>
          Buscar agente
          <input type="search" value={nombre} onChange={(e) => cambiar(e.target.value, rol)} />
        </label>
        <div role="group" aria-label="Filtrar por rol">
          {ROLES.map((opcion) => {
            const valor = opcion === "Todos" ? "" : opcion;
            return (
              <button key={opcion} type="button" aria-pressed={rol === valor} onClick={() => cambiar(nombre, valor)}>
                {opcion}
              </button>
            );
          })}
        </div>
      </div>
      <p role="status">
        {visibles.length} de {heroes.length} héroes
      </p>
      {visibles.length === 0 ? (
        <p>Ningún héroe coincide con la búsqueda.</p>
      ) : (
        <ul className="lista-heroes">
          {visibles.map((heroe) => (
            <li key={heroe.id}>
              <EnlaceHeroe heroe={heroe} /> · {heroe.rol} · {heroe.coste} créditos
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

// useSearchParams exige un límite de Suspense: sin él, el build no puede prerenderizar la página.
export function CatalogoCliente({ heroes }: { heroes: Heroe[] }) {
  return (
    <Suspense fallback={<p role="status">Preparando filtros…</p>}>
      <Filtrable heroes={heroes} />
    </Suspense>
  );
}
