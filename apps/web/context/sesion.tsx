"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { obtenerUsuarioActual, type ErrorApi, type Sesion, type Usuario } from "../lib/autenticacion";

export type { Sesion, Usuario };

type ValorSesion = {
  sesion: Sesion | null;
  guardarSesion: (sesion: Sesion) => void;
  limpiarSesion: () => void;
};

const SesionContext = createContext<ValorSesion | null>(null);

// La API docente pide guardar el token solo en memoria: nada de localStorage
// ni cookies. Al recargar, la persona vuelve a iniciar sesión.
export function SesionProveedor({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<Sesion | null>(null);
  const tokenActual = useRef<string | null>(null); // para descartar respuestas de una sesión ya cerrada

  const guardarSesion = useCallback((nueva: Sesion) => {
    tokenActual.current = nueva.token;
    setSesion(nueva);
  }, []);

  const limpiarSesion = useCallback(() => {
    tokenActual.current = null;
    setSesion(null);
  }, []);

  // Al abrir una sesión se confirma con GET /auth/me: el rol que se muestra es el que
  // devuelve el servidor. Un 401 (token vencido o revocado) limpia la sesión.
  const token = sesion?.token;
  useEffect(() => {
    if (!token) return;
    obtenerUsuarioActual(token)
      .then((usuario) => {
        // Si mientras tanto se cerró sesión o se entró con otra cuenta, se ignora la respuesta.
        if (tokenActual.current === token) setSesion((actual) => (actual ? { ...actual, usuario } : actual));
      })
      .catch((e: ErrorApi) => {
        if (e.status === 401 && tokenActual.current === token) limpiarSesion();
      });
  }, [token, limpiarSesion]);

  return <SesionContext.Provider value={{ sesion, guardarSesion, limpiarSesion }}>{children}</SesionContext.Provider>;
}

export function useSesion() {
  const valor = useContext(SesionContext);
  if (!valor) throw new Error("useSesion se usa dentro de <SesionProveedor>.");
  return valor;
}
