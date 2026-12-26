import type { ReactElement } from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { TooltipProvider } from "../ui/tooltip";
import { StatCard, StatCardGrid, statColumns } from "./stat-card";

const show = (ui: ReactElement) => render(<TooltipProvider>{ui}</TooltipProvider>);
const slot = (name: string) => document.querySelector(`[data-slot="${name}"]`) as HTMLElement;

describe("StatCard", () => {
  it("solo la cifra va grande; la variación y su contexto, en una frase debajo", () => {
    show(
      <StatCard label="Ingreso mensual recurrente" value="27.000 €" delta={{ text: "+5,1 %", good: true }} hint="este mes, objetivo 5 %">
        324.000 € al año
      </StatCard>,
    );
    expect(slot("card-title").textContent).toBe("27.000 €");
    expect(slot("card-content").textContent).toBe("+5,1 % este mes, objetivo 5 %324.000 € al año");
  });

  it("la variación lleva color solo si se sabe si es buena o mala", () => {
    const color = (good: boolean | null) => {
      const { unmount } = show(<StatCard label="Caja" value="1 €" delta={{ text: "−5 %", good }} />);
      const cls = screen.getByText("−5 %").className;
      unmount();
      return cls;
    };
    expect(color(true)).toContain("text-success");
    expect(color(false)).toContain("text-destructive");
    expect(color(null)).not.toMatch(/success|destructive/);
  });

  it("una cifra estimada lo dice con una palabra al lado", () => {
    show(<StatCard label="Resultado" value="+2.446 €" estimated />);
    expect(slot("card-title").textContent).toBe("+2.446 €estimado");
    expect(slot("card-title").innerHTML).not.toContain("underline");
  });

  it("en rojo la cifra mala y en gris la que no tiene dato", () => {
    const { unmount } = show(<StatCard label="Vencido" value="2.150 €" negative />);
    expect(slot("card-title").className).toContain("text-destructive");
    unmount();
    show(<StatCard label="Meses de caja" value="—" />);
    expect(slot("card-title").className).toContain("text-muted-foreground");
  });

  it("con enlace, toda la tarjeta lleva a la página y la ayuda sigue aparte", () => {
    show(<StatCard label="Caja" value="82.400 €" href="#tesoreria" info="Saldo del banco" />);
    const link = screen.getByRole("link", { name: "Caja" });
    expect(link.getAttribute("href")).toBe("#tesoreria");
    expect(link.className).toContain("after:absolute");
    expect(link.contains(screen.getByRole("button", { name: "Qué es Caja" }))).toBe(false);
  });

  it("la app pinta el enlace con su router y también puede ser un botón", () => {
    const onClick = vi.fn();
    show(
      <>
        <StatCard label="Caja" value="1 €" href="/caja" renderLink={({ href, className, children }) => <a data-router href={href} className={className}>{children}</a>} />
        <StatCard label="Críticas" value={3} onClick={onClick} />
      </>,
    );
    expect(screen.getByRole("link", { name: "Caja" }).hasAttribute("data-router")).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Críticas" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});

describe("StatCardGrid", () => {
  it("hasta cinco cifras caben en una fila; con más, filas iguales", () => {
    expect([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(statColumns)).toEqual([1, 2, 3, 4, 5, 3, 4, 4, 3, 5]);
  });

  it("cuenta solo las cifras que se pintan", () => {
    show(
      <StatCardGrid>
        <StatCard label="Caja" value="1 €" />
        {null}
        <StatCard label="Cobros" value="2 €" />
        {false}
        <StatCard label="Pagos" value="3 €" />
      </StatCardGrid>,
    );
    expect(slot("stat-card-grid").getAttribute("style")).toContain("repeat(3,");
  });
});
