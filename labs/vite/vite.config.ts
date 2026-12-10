import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  root: "labs/vite",
  envDir: "../..",
  plugins: [react()],
  // Alias: "@dominio/filtrar" en vez de "../../../packages/dominio/filtrar".
  // Debe coincidir con "paths" de tsconfig.json (TypeScript) para que ambos lo entiendan.
  resolve: { alias: { "@dominio": fileURLToPath(new URL("../../packages/dominio", import.meta.url)) } },
  build: { outDir: "../../dist", emptyOutDir: true },
});
