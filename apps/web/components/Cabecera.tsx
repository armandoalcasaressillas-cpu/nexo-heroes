"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSesion } from "../context/sesion";
import { cerrarSesion, type ErrorApi } from "../lib/autenticacion";

const enlaces = [
  { href: "/", texto: "Campaña" },
  { href: "/catalogo", texto: "Catálogo" },
  { href: "/equipos", texto: "Mis equipos" },
  { href: "/reto", texto: "El reto" },
];

export function Cabecera() {
  const ruta = usePathname();
  const { sesion, limpiarSesion } = useSesion();
  const router = useRouter();
  const [saliendo, setSaliendo] = useState(false);
  const [errorSalida, setErrorSalida] = useState("");

  // POST /auth/logout revoca el token en el servidor. Solo con éxito (o 401, token ya
  // inválido) se limpia la sesión local. Si falla la red, NO se da por cerrada: se ofrece reintentar.
  async function salir() {
    if (!sesion) return;
    setSaliendo(true);
    setErrorSalida("");
    try {
      await cerrarSesion(sesion.token);
      limpiarSesion();
      router.push("/ingresar");
    } catch (e) {
      if ((e as ErrorApi).status === 401) {
        limpiarSesion();
        router.push("/ingresar");
      } else {
        setErrorSalida("No se pudo cerrar la sesión (sin conexión). Reintenta.");
      }
    } finally {
      setSaliendo(false);
    }
  }
  const actual = (href: string) => (ruta === href ? "page" : undefined);

  return (
    <header className="cabecera-app">
      <Link href="/" className="marca">
        NEXO
      </Link>
      <nav aria-label="Principal">
        {enlaces.map((enlace) => (
          <Link key={enlace.href} href={enlace.href} aria-current={actual(enlace.href)}>
            {enlace.texto}
          </Link>
        ))}
        {sesion?.usuario.rol === "coordinador" && (
          <Link href="/coordinacion" aria-current={actual("/coordinacion")}>
            Coordinación
          </Link>
        )}
      </nav>
      {sesion ? (
        <div className="sesion-app">
          <span>
            {sesion.usuario.usuario} · {sesion.usuario.rol}
          </span>
          <button type="button" className="boton-primario" onClick={salir} disabled={saliendo}>
            {saliendo ? "Saliendo…" : errorSalida ? "Reintentar salir" : "Salir"}
          </button>
          {errorSalida && <span role="alert">{errorSalida}</span>}
        </div>
      ) : (
        <Link href="/ingresar" className="boton-primario">
          Ingresar
        </Link>
      )}
    </header>
  );
}
