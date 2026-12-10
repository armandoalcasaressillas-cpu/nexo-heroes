"use client";

// Límite de error: captura las excepciones de las páginas (por ejemplo, la API caída).
// Debe ser componente cliente porque reset() vuelve a intentar renderizar en el navegador.
export default function ErrorApp({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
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
