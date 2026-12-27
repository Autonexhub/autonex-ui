import { beforeEach, describe, expect, it } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { drawnText, useCharts } from "../../test/charts";
import { CASH_SCENARIOS_STORAGE_KEY, CashOverviewChart } from "./cash-overview-chart";

useCharts();
beforeEach(() => localStorage.clear());

const month = (m: string, actual: number | null, [upside, base, downside]: (number | null)[]) => ({
  month: m, actual_cents: actual, forecast_cents: base, forecast_upside: upside, forecast_base: base, forecast_downside: downside,
});
const series = [
  month("2026-10", 1_500_000, [null, null, null]),
  month("2026-11", 1_800_000, [1_800_000, 1_800_000, 1_800_000]),
  month("2026-12", null, [2_500_000, 1_700_000, 900_000]),
];
const props = { series, cushionCents: 300_000, asOf: "2026-11-10" };
const drawn = async (el: HTMLElement) => (await drawnText(el)).map((t) => t.replace(/\u00a0/g, " "));

describe("CashOverviewChart", () => {
  it("escribe el colchón, dónde es hoy y cómo acaba cada escenario", async () => {
    const { container } = render(<CashOverviewChart {...props} />);
    expect(await drawn(container)).toEqual(expect.arrayContaining(["Hoy", "Colchón 3.000 €", "Cielo 25 mil €", "Tierra 17 mil €", "Infierno 9 mil €"]));
  });
  it("recuerda los escenarios que se apagan", async () => {
    const first = render(<CashOverviewChart {...props} />);
    fireEvent.click(screen.getByRole("button", { name: "Infierno" }));
    await waitFor(async () => expect(await drawn(first.container)).not.toContain("Infierno 9 mil €"));
    expect(JSON.parse(localStorage.getItem(CASH_SCENARIOS_STORAGE_KEY)!)).toEqual(["base", "upside"]);
    first.unmount();
    render(<CashOverviewChart {...props} />);
    expect(screen.getByRole("button", { name: "Infierno" }).getAttribute("aria-pressed")).toBe("false");
    expect(screen.getByRole("button", { name: "Cielo" }).getAttribute("aria-pressed")).toBe("true");
  });
  it("con un solo escenario, es la previsión", () => {
    render(<CashOverviewChart {...props} series={series.map((s) => ({ ...s, forecast_upside: null, forecast_downside: null }))} />);
    expect(screen.getAllByRole("button").map((b) => b.textContent)).toEqual(["Real", "Previsión (escenario Tierra)"]);
  });
});
