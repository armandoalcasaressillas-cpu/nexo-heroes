import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

// Configuración de pruebas: mismo alias que el laboratorio y solo la carpeta tests.
// Las pruebas E2E de Playwright (tests/e2e) se ejecutan aparte con `npx playwright test`.
export default defineConfig({
  plugins: [react()],
  resolve: { alias: { "@dominio": fileURLToPath(new URL("./packages/dominio", import.meta.url)) } },
  test: { include: ["tests/**/*.test.{ts,tsx}"], exclude: ["tests/e2e/**", "node_modules/**"] },
});
