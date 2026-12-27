import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { drawnText, useCharts } from "../../test/charts";
import { CashFlowChart } from "./cash-flow-chart";

useCharts();

const period = (month: string, label: string, inCents: number, outCents: number, closing: number) => ({
  start: `${month}-01`, end: `${month}-28`, label, in_cents: inCents, out_cents: -outCents, closing_cents: closing, lines: [],
});
const data = {
  horizon: "months" as const,
  as_of: "2026-11-10",
  opening_cents: 1_500_000,
  cushion_cents: 300_000,
  breach: null,
  periods: [
    period("2026-11", "Noviembre de 2026", 500_000, 200_000, 1_800_000),
    period("2026-12", "Diciembre de 2026", 100_000, 900_000, 1_000_000),
    period("2027-01", "Enero de 2027", 700_000, 100_000, 1_600_000),
  ],
};
const drawn = async (el: HTMLElement) => (await drawnText(el)).map((t) => t.replace(/\u00a0/g, " "));
const tip = (el: HTMLElement) => [...el.querySelectorAll("[data-row]")].map((r) => r.textContent?.replace(/\u00a0/g, " "));

describe("CashFlowChart", () => {
  it("escribe el colchón, el mínimo y cómo acaba el saldo", async () => {
    const { container } = render(<CashFlowChart data={data} />);
    expect(await drawn(container)).toEqual(expect.arrayContaining(["Hoy", "Dic 26", "Colchón 3.000 €", "Mínimo 10.000 €", "Saldo 16 mil €"]));
  });
  it("si el saldo baja del colchón, señala dónde", async () => {
    const { container } = render(<CashFlowChart data={{ ...data, cushion_cents: 1_200_000, breach: { period_start: "2026-12-01", balance_cents: 1_000_000 } }} />);
    const texts = await drawn(container);
    expect(texts).toContain("Bajo el colchón");
    expect(texts.join(" ")).not.toContain("Mínimo");
  });
  it("se abre el periodo pulsado; «Hoy» no es un periodo", async () => {
    const onPeriodClick = vi.fn();
    const { container } = render(<CashFlowChart data={data} onPeriodClick={onPeriodClick} />);
    await drawnText(container);
    const chart = screen.getByRole("img");
    fireEvent.keyDown(chart, { key: "ArrowRight" });
    await waitFor(() => expect(tip(container)).toEqual(["Saldo final15.000 €", "Margen sobre el colchón+12.000 €"]));
    fireEvent.keyDown(chart, { key: "Enter" });
    expect(onPeriodClick).not.toHaveBeenCalled();
    fireEvent.keyDown(chart, { key: "ArrowRight" });
    await waitFor(() => expect(tip(container)[0]).toBe("Cobros5.000 €"));
    fireEvent.keyDown(chart, { key: "Enter" });
    expect(onPeriodClick).toHaveBeenCalledWith("2026-11-01");
  });
});
