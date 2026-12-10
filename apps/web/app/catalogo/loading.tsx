// Se muestra mientras el servidor espera cargarCatalogoServidor (streaming con Suspense).
export default function CargandoCatalogo() {
  return (
    <main className="pagina">
      <p className="kicker">Arsenal de héroes</p>
      <h1>Catálogo</h1>
      <p role="status">Cargando héroes…</p>
    </main>
  );
}
