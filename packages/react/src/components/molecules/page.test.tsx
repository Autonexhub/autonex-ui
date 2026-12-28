import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ChartCard } from "../charts";
import { EmptyState } from "./empty-state";
import { LoadError } from "./load-error";
import { Page } from "./page";

describe("Page", () => {
  it("el título es el de la página, con su frase, sus acciones y lo de dentro", () => {
    render(
      <Page title="Contactos" description="Todas las personas que os han escrito." actions={<button type="button">Añadir contacto</button>}>
        <p>La lista</p>
      </Page>,
    );
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Contactos");
    expect(screen.getByText("Todas las personas que os han escrito.").tagName).toBe("P");
    expect(screen.getByRole("button", { name: "Añadir contacto" })).toBeTruthy();
    expect(screen.getByText("La lista")).toBeTruthy();
  });

  it("los filtros van a la derecha de las pestañas, en su misma línea y antes del contenido", () => {
    render(
      <Page title="Métricas" tabs={<div role="tablist">Canales</div>} filters={<button type="button">Centro</button>}>
        <p>Las cifras</p>
      </Page>,
    );
    const [tabs, filter, content] = [screen.getByRole("tablist"), screen.getByRole("button", { name: "Centro" }), screen.getByText("Las cifras")];
    const row = tabs.closest("[data-slot=page-tabs]")!;
    expect(row.contains(filter)).toBe(true);
    expect(row.contains(content)).toBe(false);
    expect(tabs.compareDocumentPosition(filter)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  it("sin pestañas ni filtros no queda una línea vacía", () => {
    const { container } = render(<Page title="Centros" />);
    expect(container.querySelector("[data-slot=page-tabs]")).toBeNull();
  });

  it("lo que ya viene pintado bajo el título no se mete en un párrafo", () => {
    render(<Page title="Resumen" description={<div data-testid="frescura">Datos a 5 nov</div>} />);
    expect(screen.getByTestId("frescura").closest("p")).toBeNull();
  });
});

describe("LoadError", () => {
  it("dice qué no ha cargado y deja volver a probar", () => {
    const onRetry = vi.fn();
    render(<LoadError title="No se han podido cargar las métricas" description="El servidor no responde." onRetry={onRetry} />);
    const aviso = screen.getByRole("alert");
    expect(aviso.getAttribute("data-variant")).toBe("destructive");
    expect(aviso.textContent).toContain("El servidor no responde.");
    fireEvent.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(onRetry).toHaveBeenCalledOnce();
  });

  it("sin nada que reintentar no hay botón, y el texto se puede cambiar", () => {
    const { rerender } = render(<LoadError title="No se ha podido cargar" />);
    expect(screen.queryByRole("button")).toBeNull();
    rerender(<LoadError title="No s'ha pogut carregar" onRetry={vi.fn()} labels={{ retry: "Torna-ho a provar" }} />);
    expect(screen.getByRole("button", { name: "Torna-ho a provar" })).toBeTruthy();
  });
});

describe("EmptyState", () => {
  it("con todo: icono, título, frase y su botón", () => {
    const { container } = render(
      <EmptyState icon={<svg data-testid="icono" />} title="Aún no hay conversaciones" description="Conecta un canal." action={<button type="button">Conectar canal</button>} />,
    );
    expect(screen.getByTestId("icono").closest('[data-slot="empty-icon"]')).toBeTruthy();
    expect(container.querySelector('[data-slot="empty-title"]')?.textContent).toBe("Aún no hay conversaciones");
    expect(container.querySelector('[data-slot="empty-description"]')?.textContent).toBe("Conecta un canal.");
    expect(container.querySelector('[data-slot="empty-content"] button')?.textContent).toBe("Conectar canal");
  });

  it("lo que no se le da no deja hueco", () => {
    const { container } = render(<EmptyState title="Sin notas" />);
    for (const slot of ["empty-icon", "empty-description", "empty-content"]) expect(container.querySelector(`[data-slot="${slot}"]`)).toBeNull();
  });
});

describe("ChartCard", () => {
  it("pone el título a la gráfica, y lo de la esquina en la esquina", () => {
    const { container } = render(<ChartCard title="Coste al día" description="Últimos 14 días" action={<button type="button">Exportar</button>}><p>La gráfica</p></ChartCard>);
    expect(container.querySelector('[data-slot="card-title"]')?.textContent).toBe("Coste al día");
    expect(container.querySelector('[data-slot="card-description"]')?.textContent).toBe("Últimos 14 días");
    expect(container.querySelector('[data-slot="card-action"]')?.textContent).toBe("Exportar");
    expect(container.querySelector('[data-slot="card-content"]')?.textContent).toBe("La gráfica");
  });
});
