// Prueba de autorización contra la API docente real (sin imprimir tokens ni claves).
// Uso (PowerShell):
//   $env:NEXO_ALIAS="alias1"; $env:NEXO_CLAVE="clave1"; $env:NEXO_ALIAS2="alias2"; $env:NEXO_CLAVE2="clave2"; npx tsx scripts/probar-autorizacion.ts
// Uso (Git Bash):
//   NEXO_ALIAS=alias1 NEXO_CLAVE=clave1 NEXO_ALIAS2=alias2 NEXO_CLAVE2=clave2 npx tsx scripts/probar-autorizacion.ts
// La segunda cuenta es opcional: sirve para comprobar el 404 de un equipo ajeno.
import { cerrarSesion, iniciarSesion } from "../apps/web/lib/autenticacion";
import { crearEquipo, eliminarEquipo, listarEquipos, obtenerEquipo } from "../apps/web/lib/operaciones";
import { publicarMision } from "../apps/web/lib/misiones";

const estado = async (promesa: Promise<unknown>) =>
  promesa.then(() => "OK").catch((e: { status?: number }) => (e.status ? `HTTP ${e.status}` : "sin red"));

async function main() {
  const { NEXO_ALIAS, NEXO_CLAVE, NEXO_ALIAS2, NEXO_CLAVE2 } = process.env;
  if (!NEXO_ALIAS || !NEXO_CLAVE) throw new Error("Define NEXO_ALIAS y NEXO_CLAVE");

  const a = await iniciarSesion({ usuario: NEXO_ALIAS, clave: NEXO_CLAVE });
  console.log(`1. Login cuenta A (${a.usuario.rol}): OK`);

  const equipo = await crearEquipo(a.token, { nombre: "Prueba de permisos", integrantes: [1, 2] });
  console.log(`2. Crear equipo propio: OK (id ${equipo.id})`);

  console.log(
    `3. Publicar misión siendo ${a.usuario.rol}:`,
    await estado(
      publicarMision(a.token, {
        nombre: "Prueba",
        lugarId: 1,
        presupuesto: 100,
        objetivo: 100,
        rolesRequeridos: ["Control"],
      }),
    ),
    a.usuario.rol === "operador" ? "(esperado: HTTP 403)" : "",
  );

  if (NEXO_ALIAS2 && NEXO_CLAVE2) {
    const b = await iniciarSesion({ usuario: NEXO_ALIAS2, clave: NEXO_CLAVE2 });
    console.log(
      "4. Cuenta B lee el equipo de A:",
      await estado(obtenerEquipo(b.token, equipo.id)),
      "(esperado: HTTP 404)",
    );
    await cerrarSesion(b.token);
  } else {
    console.log("4. (omitido: define NEXO_ALIAS2 y NEXO_CLAVE2 para probar el 404 de un equipo ajeno)");
  }

  await eliminarEquipo(a.token, equipo.id);
  console.log("5. Eliminar el equipo de prueba: OK (204)");

  await cerrarSesion(a.token);
  console.log("6. Cerrar sesión: OK (204)");
  console.log("7. Listar equipos con el token revocado:", await estado(listarEquipos(a.token)), "(esperado: HTTP 401)");
}

main().catch(e => {
  console.error("Falló:", e instanceof Error ? e.message : e);
  process.exit(1);
});
