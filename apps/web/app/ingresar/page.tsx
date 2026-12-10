import { FormularioAcceso } from "../../components/FormularioAcceso";

// Registro e inicio de sesión contra la API docente.
export default function Ingresar() {
  return (
    <main className="pagina">
      <h1>Ingresar</h1>
      <p>Usa un alias propio y una clave exclusiva para este ejercicio (no tu contraseña personal).</p>
      <FormularioAcceso />
    </main>
  );
}
