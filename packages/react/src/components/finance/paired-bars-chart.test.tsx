import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { drawnText, useCharts } from "../../test/charts";
import { PairedBarsChart } from "./paired-bars-chart";

useCharts();

const month = (m: string, recurring: number, usage: number, costs: number) => ({
  month: m,
  in: [{ key: "recurring", label: "Recurrente", cents: recurring }, { key: "usage", label: "Consumo", cents: usage }, { key: "other", label: "Otros", cents: 0 }],
  out: [{ key: "costs", label: "Gastos", cents: costs }],
  net_cents: recurring + usage - costs,
});
const rows = [month("2026-09", 200_000, 50_000, 300_000), month("2026-10", 400_000, 0, 100_000)];
const text = (el: Element) => el.textContent?.replace(/\u00a0/g, " ");

describe("PairedBarsChart", () => {
  it("solo enseña lo que tiene importe, con el resultado de cada mes", () => {
    render(<PairedBarsChart rows={rows} />);
    expect(within(screen.getByRole("table")).getAllByRole("row").map((r) => [...r.children].map(text))).toEqual([
      ["", "Recurrente", "Consumo", "Gastos", "Resultado"],
      ["Sept 26", "2.000 €", "500 €", "3.000 €", "−500 €"],
      ["Oct 26", "4.000 €", "0 €", "1.000 €", "3.000 €"],
    ]);
    expect(screen.queryByText(/incompletos/)).toBeNull();
  });
  it("avisa de los meses sin todos sus costes y abre el que se pulsa", async () => {
    const onMonthClick = vi.fn();
    const { container } = render(<PairedBarsChart rows={rows} incompleteMonths={["2026-09"]} onMonthClick={onMonthClick} />);
    expect(await drawnText(container)).toEqual(expect.arrayContaining(["Sept 26*", "Oct 26"]));
    expect(screen.getByText("* Con costes incompletos: sept 26")).toBeTruthy();
    const chart = screen.getByRole("img");
    fireEvent.keyDown(chart, { key: "ArrowRight" });
    await waitFor(() => expect(text(container)).toContain("faltan compras en Holded"));
    expect([...container.querySelectorAll("[data-row]")].map(text)).toEqual(["Recurrente2.000 €", "Consumo500 €", "Entradas2.500 €", "Gastos3.000 €", "Salidas3.000 €", "Resultado−500 €"]);
    fireEvent.keyDown(chart, { key: "Enter" });
    expect(onMonthClick).toHaveBeenCalledWith("2026-09");
  });
});
