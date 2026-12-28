import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { TableSkeleton, TimeGridSkeleton } from "./skeletons";

afterEach(cleanup);

describe("TableSkeleton", () => {
  it("es la misma tabla que vendrá: sus títulos, sus anchos y la columna de casillas", () => {
    const { container } = render(
      <TableSkeleton rows={2} checkboxColumn headers={["Nombre", "Importe"]} template="minmax(0,1fr) 8rem" aligns={["left", "right"]} />,
    );
    expect(screen.getByRole("table").getAttribute("aria-busy")).toBe("true");
    expect(screen.getAllByRole("columnheader").map((h) => h.textContent)).toEqual(["", "Nombre", "Importe"]);
    expect(screen.getByRole("columnheader", { name: "Importe" }).className).toContain("text-right");
    expect(Array.from(container.querySelectorAll("col")).map((c) => c.style.width)).toEqual(["3rem", "", "8rem"]);
    expect(screen.getAllByRole("row")).toHaveLength(3);
  });

  it("sin títulos conocidos, la cabecera también espera", () => {
    render(<TableSkeleton rows={1} columns={3} />);
    expect(screen.getAllByRole("columnheader").map((h) => h.querySelector('[data-slot="skeleton"]') !== null)).toEqual([true, true, true]);
  });
});

describe("TimeGridSkeleton", () => {
  it("un hueco por día, y dice que está cargando", () => {
    render(<TimeGridSkeleton columns={5} />);
    const grid = screen.getByRole("status", { name: "Cargando" });
    expect(grid.children).toHaveLength(5);
  });
});
