"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { iniciarSesion, registrarUsuario, type ErrorApi } from "../lib/autenticacion";
import { useSesion } from "../context/sesion";

function mensajeDeError(e: unknown): string {
  const error = e as Partial<ErrorApi>;
  if (!error.status) return "Sin conexión con la API. Revisa tu red e inténtalo de nuevo.";
  if (error.status === 401) return "Alias o clave incorrectos.";
  if (error.status === 409) return "Ese alias ya existe. Elige otro o ingresa con él.";
  if (error.status === 400) return `Datos no válidos: ${error.message}`;
  if (error.status === 429) return "Demasiados intentos. Espera un momento.";
  return `Error ${error.status}: ${error.message}`;
}

// Un solo formulario con dos acciones: Ingresar (login) y Crear cuenta (registro).
export function FormularioAcceso() {
  const { guardarSesion } = useSesion();
  const router = useRouter();
  const [enviando, setEnviando] = useState<"ingresar" | "registrar" | null>(null);
  const [error, setError] = useState("");

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const formulario = new FormData(evento.currentTarget);
    // El botón pulsado decide la acción (submitter).
    const accion =
      (evento.nativeEvent as SubmitEvent).submitter?.getAttribute("value") === "registrar" ? "registrar" : "ingresar";
    const datos = {
      usuario: String(formulario.get("usuario") ?? "").trim(),
      clave: String(formulario.get("clave") ?? ""),
    };
    setEnviando(accion);
    setError("");
    try {
      const sesion = accion === "registrar" ? await registrarUsuario(datos) : await iniciarSesion(datos);
      guardarSesion(sesion); // solo en memoria (Context)
      router.push("/equipos");
    } catch (e) {
      setError(mensajeDeError(e)); // no se establece sesión
    } finally {
      setEnviando(null);
    }
  }

  return (
    <form onSubmit={enviar} className="formulario-acceso">
      <label>
        Alias
        <input name="usuario" autoComplete="username" required minLength={3} maxLength={40} pattern="[a-z0-9_\-]+" />
      </label>
      <small>3 a 40 caracteres: minúsculas sin tildes, números, guion y guion bajo.</small>
      <label>
        Clave
        <input name="clave" type="password" autoComplete="current-password" required minLength={10} maxLength={128} />
      </label>
      <div className="acciones">
        <button type="submit" value="ingresar" className="boton-primario" disabled={enviando !== null}>
          {enviando === "ingresar" ? "Ingresando…" : "Ingresar"}
        </button>
        <button type="submit" value="registrar" disabled={enviando !== null}>
          {enviando === "registrar" ? "Creando cuenta…" : "Crear cuenta"}
        </button>
      </div>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}
