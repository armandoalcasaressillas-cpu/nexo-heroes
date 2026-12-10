// Índice de evidencias del commit entregado y su revisión estructural.
// Uso: npx tsx scripts/revisarEvidencias.ts
import { revisarEntrega, type Evidencia } from "../packages/dominio/revisarEntrega";

export const indice: Evidencia[] = [
  { paso: 1, ruta: "docs/instalacion.md", simbolo: "Gestor elegido: npm", prueba: "docs/capturas/3-5-terminal.png" },
  { paso: 2, ruta: "labs/vite/src/TarjetaHeroe.tsx", simbolo: "TarjetaHeroe", prueba: "docs/capturas/4-1-build.png" },
  {
    paso: 3,
    ruta: "packages/dominio/estado.ts",
    simbolo: "EstadoCarga, estaListo, validarCatalogo",
    prueba: "docs/capturas/3-7-invalido.png",
  },
  {
    paso: 4,
    ruta: "packages/dominio/filtrar.ts",
    simbolo: "filtrarPorNombre, crearFiltroNombre",
    prueba: "docs/capturas/3-2-busqueda.png",
  },
  {
    paso: 5,
    ruta: "packages/dominio/resumir.ts",
    simbolo: "resumirEquipo, cumpleRequisitos",
    prueba: "docs/capturas/3-3-estadisticas.png",
  },
  {
    paso: 6,
    ruta: "packages/dominio/reclutar.ts",
    simbolo: "reclutar, sumarCreditos",
    prueba: "tests/reclutar.test.ts",
  },
  {
    paso: 7,
    ruta: "packages/dominio/etiqueta.ts",
    simbolo: "etiquetaMision",
    prueba: "docs/capturas/3-6-sin-mision.png",
  },
  {
    paso: 8,
    ruta: "packages/dominio/cargar.ts",
    simbolo: "cargarJSON, cargarPaginas, conReintento",
    prueba: "docs/capturas/3-1-cancelada.png",
  },
  { paso: 9, ruta: "labs/vite/src/useCatalogo.ts", simbolo: "useCatalogo", prueba: "docs/capturas/4-2-desmontar.png" },
  { paso: 10, ruta: "packages/dominio/equipoReducer.ts", simbolo: "equipoReducer", prueba: "tests/equipo.test.ts" },
  {
    paso: 11,
    ruta: "packages/dominio/filtros.ts",
    simbolo: "serializarFiltros, leerFiltros",
    prueba: "docs/capturas/5-5-url.png",
  },
  {
    paso: 12,
    ruta: "labs/vite/src/EstadoCatalogo.tsx",
    simbolo: "EstadoCatalogo",
    prueba: "tests/EstadoCatalogo.test.tsx",
  },
  {
    paso: 13,
    ruta: "package.json",
    simbolo: "scripts lint, format:check, typecheck, test, build",
    prueba: "docs/capturas/3-8-scripts.png",
  },
  { paso: 14, ruta: "tests/equipo.contrato.ts", simbolo: "probarReducer", prueba: "docs/capturas/3-9-tests.png" },
  {
    paso: 15,
    ruta: "apps/web/components/EnlaceHeroe.tsx",
    simbolo: "rutaHeroe, EnlaceHeroe",
    prueba: "docs/capturas/4-4-expediente.png",
  },
  {
    paso: 16,
    ruta: "apps/web/lib/catalogoServidor.ts",
    simbolo: "cargarCatalogoServidor",
    prueba: "docs/capturas/4-3-build.png",
  },
  {
    paso: 17,
    ruta: "apps/web/lib/servicios.ts",
    simbolo: "obtenerHeroes, obtenerHeroe, crearEquipo",
    prueba: "docs/capturas/5-1-formacion.png",
  },
  {
    paso: 18,
    ruta: "apps/web/lib/operaciones.ts",
    simbolo: "listarEquipos … eliminarAsignacion",
    prueba: "apps/web/components/MisEquipos.tsx (/equipos)",
  },
  {
    paso: 19,
    ruta: "apps/web/lib/autenticacion.ts",
    simbolo: "iniciarSesion, cerrarSesion",
    prueba: "scripts/probar-autorizacion.ts",
  },
  {
    paso: 20,
    ruta: "apps/web/lib/formulario.ts",
    simbolo: "equipoSchema, leerFormulario",
    prueba: "docs/capturas/5-7-errores.png",
  },
  {
    paso: 21,
    ruta: "apps/web/lib/respuestaEquipo.ts",
    simbolo: "esEquipo, interpretarEquipo",
    prueba: "tests/respuestaEquipo.test.ts",
  },
  {
    paso: 22,
    ruta: "apps/web/lib/consultas.ts",
    simbolo: "consultarMision, asignarEquipo",
    prueba: "docs/capturas/5-3-graphql.png",
  },
  {
    paso: 23,
    ruta: "labs/signals/src/presupuesto.ts",
    simbolo: "crearPresupuesto",
    prueba: "labs/signals/src/App.tsx (contadores de renders)",
  },
  { paso: 24, ruta: "wasm/potencia.wat", simbolo: "media", prueba: "tests/potenciaWasm.test.ts" },
  { paso: 25, ruta: "apps/web/lib/cacheCatalogo.ts", simbolo: "crearCacheCatalogo", prueba: "docs/performance.md" },
  {
    paso: 26,
    ruta: "packages/dominio/normalizarIds.ts",
    simbolo: "normalizarIds",
    prueba: "tests/normalizarIds.test.ts",
  },
  {
    paso: 27,
    ruta: ".github/workflows/ci.yml",
    simbolo: "jobs verificar, web, signals",
    prueba: "pestaña Actions del repositorio",
  },
  { paso: 28, ruta: "scripts/comprobarPublicacion.ts", simbolo: "comprobarPublicacion", prueba: "docs/despliegue.md" },
  {
    paso: 29,
    ruta: "packages/dominio/revisarEntrega.ts",
    simbolo: "revisarEntrega",
    prueba: "tests/revisarEntrega.test.ts",
  },
];

console.log(revisarEntrega(indice));
