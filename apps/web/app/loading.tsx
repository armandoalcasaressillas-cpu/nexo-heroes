// Next.js lo muestra automáticamente mientras una página de servidor espera sus datos
// (por debajo es un <Suspense>). Se ve al navegar a /catalogo o a un expediente.
export default function Cargando() {
  return (
    <main className="pagina">
      <p role="status">Cargando…</p>
    </main>
  );
}
