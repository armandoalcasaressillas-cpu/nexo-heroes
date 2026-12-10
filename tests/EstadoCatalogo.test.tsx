// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { EstadoCatalogo } from "../labs/vite/src/EstadoCatalogo";

afterEach(cleanup);

const base = { heroes: [], onReintentar: vi.fn(), onSeleccionar: vi.fn() };

describe("EstadoCatalogo (componente con carga y error)", () => {
  it("cargando expone role=status", () => {
    render(<EstadoCatalogo {...base} estado="cargando" />);
    expect(screen.getByRole("status")).toHaveTextContent(/cargando/i);
  });

  it("error muestra el mensaje con role=alert y Reintentar llama al callback", () => {
    const onReintentar = vi.fn();
    render(<EstadoCatalogo {...base} estado="error" error="Conexión interrumpida" onReintentar={onReintentar} />);
    expect(screen.getByRole("alert")).toHaveTextContent("Conexión interrumpida");
    fireEvent.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(onReintentar).toHaveBeenCalledOnce();
  });

  it("lista vacía muestra «Sin héroes»", () => {
    render(<EstadoCatalogo {...base} estado="listo" />);
    expect(screen.getByText("Sin héroes")).toBeInTheDocument();
  });

  it("seleccionar un héroe envía su id", () => {
    const onSeleccionar = vi.fn();
    render(
      <EstadoCatalogo {...base} estado="listo" heroes={[{ id: 37, nombre: "Raíz" }]} onSeleccionar={onSeleccionar} />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Raíz" }));
    expect(onSeleccionar).toHaveBeenCalledWith(37);
  });
});
