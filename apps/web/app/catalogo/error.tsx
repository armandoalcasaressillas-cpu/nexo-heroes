"use client";

// Error propio del catálogo: si la API falla, el resto de la app (cabecera, navegación) sigue en pie.
export default function ErrorCatalogo({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <main className="pagina">
      <div role="alert">
        <h1>Conexión interrumpida</h1>
        <p>{error.message}</p>
        <button type="button" onClick={() => reset()}>
          Reintentar
        </button>
      </div>
    </main>
  );
}
