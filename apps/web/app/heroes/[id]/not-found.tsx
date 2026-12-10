import Link from "next/link";

// Se muestra cuando la página llama a notFound(): ID inválido o 404 de la API.
export default function HeroeNoEncontrado() {
  return (
    <main className="pagina">
      <h1>Héroe no encontrado</h1>
      <p>Ese expediente no existe en Ciudad Nexo.</p>
      <Link href="/catalogo">Volver al catálogo</Link>
    </main>
  );
}
