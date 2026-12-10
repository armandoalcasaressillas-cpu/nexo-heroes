import path from "node:path";
import type { NextConfig } from "next";

// La raíz de nexo-taller está dos niveles arriba. Así Next.js acepta los archivos
// compartidos de packages/dominio y packages/estilos.
const nextConfig: NextConfig = {
  turbopack: { root: path.join(__dirname, "../..") },
  // Imágenes de la API docente optimizadas por next/image (tamaño y formato según el dispositivo).
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "frontend-ucaldas-yanethm.fly.dev", pathname: "/imagenes/nexo/**" },
    ],
  },
};

export default nextConfig;
