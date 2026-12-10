import Image from "next/image";
import Link from "next/link";
import { API_NEXO } from "../lib/config";
import { cargarCatalogoServidor } from "../lib/catalogoServidor";
import { validarMisiones } from "../../../packages/dominio/estado";
import { textoEtiqueta } from "../../../packages/dominio/etiqueta";

// Campaña: portada y misiones. Componente de servidor: el HTML llega con las tarjetas.
export default async function Campana() {
  const catalogo = await cargarCatalogoServidor(API_NEXO);
  const misiones = validarMisiones(catalogo);
  const crudo = catalogo as { misiones?: { id: number; riesgo?: string }[] };
  const riesgo = (id: number) => crudo.misiones?.find(m => m.id === id)?.riesgo;

  return (
    <>
      <section className="portada" aria-labelledby="titulo-portada">
        {/* LCP: imagen principal con prioridad y tamaños declarados. */}
        <Image
          className="portada__imagen"
          src="https://frontend-ucaldas-yanethm.fly.dev/imagenes/nexo/guardianes.png"
          alt="Tres guardianes de Ciudad Nexo frente a la ciudad"
          fill
          priority
          sizes="100vw"
        />
        <div className="portada__texto">
          <p className="kicker">Ciudad Nexo / Sector 07</p>
          <h1 id="titulo-portada">
            El mañana necesita <span>un equipo.</span>
          </h1>
          <p>Elige a quienes harán la diferencia. Forma tu escuadrón. Protege la ciudad.</p>
          <Link href={`/formacion/${misiones[0]?.id ?? 1}`} className="boton-primario">
            Elegir una misión ↗
          </Link>
        </div>
      </section>

      <main className="pagina">
        <div className="encabezado-seccion">
          <div>
            <p className="kicker">01 / El objetivo</p>
            <h2 id="titulo-misiones">La ciudad no espera.</h2>
          </div>
          <p>Conoce el objetivo y sus condiciones. Abre una misión antes de reunir a tu equipo.</p>
        </div>
        <ul
          className="misiones"
          aria-labelledby="titulo-misiones"
          role="list"
          style={{ listStyle: "none", padding: 0 }}
        >
          {misiones.map((mision, i) => (
            <li key={mision.id}>
              <Link href={`/formacion/${mision.id}`} className="tarjeta-mision">
                <div className="tarjeta-mision__imagen">
                  {riesgo(mision.id) && <span className="riesgo">Riesgo {riesgo(mision.id)?.toLowerCase()}</span>}
                </div>
                <div className="tarjeta-mision__cuerpo">
                  <p className="kicker">Operación {String(i + 1).padStart(2, "0")}</p>
                  <h3>{mision.nombre}</h3>
                  {mision.descripcion && <p>{mision.descripcion}</p>}
                  <div className="cifras">
                    <div>
                      <strong>2–4</strong>
                      <span>héroes</span>
                    </div>
                    <div>
                      <strong>{mision.presupuesto}</strong>
                      <span>créditos máx.</span>
                    </div>
                    <div>
                      <strong>{mision.objetivo}</strong>
                      <span>potencia mín.</span>
                    </div>
                  </div>
                  <div className="chips">
                    Necesitas
                    {mision.rolesRequeridos.map(rol => (
                      <span key={rol} className="chip">
                        {rol}
                      </span>
                    ))}
                  </div>
                  <span className="enlace-flecha" aria-hidden="true">
                    Ver briefing y requisitos ↗
                  </span>
                  <span className="sr-only">{textoEtiqueta(mision)} créditos</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </main>
    </>
  );
}
