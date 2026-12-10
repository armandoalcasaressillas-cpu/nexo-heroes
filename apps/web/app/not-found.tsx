import Link from "next/link";

// Cualquier ruta que no existe en la app.
export default function NoEncontrado() {
  return (
    <main className="pagina">
      <h1>Página no encontrada</h1>
      <p>La ruta que buscas no existe.</p>
      <Link href="/">Volver a la campaña</Link>
    </main>
  );
}
