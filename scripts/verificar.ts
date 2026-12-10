// Uso: npx tsx scripts/verificar.ts https://tu-app.vercel.app
import { comprobarPublicacion } from "./comprobarPublicacion";

const frontend = process.argv[2] ?? "http://localhost:3000";
const api = process.argv[3] ?? "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2";

comprobarPublicacion(frontend, api).then(resultado => {
  console.log(new Date().toISOString(), frontend);
  console.log(resultado);
  process.exit(resultado.lista ? 0 : 1);
});
