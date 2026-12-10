// Tipos mínimos de Node para las pruebas (el proyecto no instala @types/node en la raíz).
declare module "node:fs" {
  export function readFileSync(ruta: URL | string): Uint8Array;
}
