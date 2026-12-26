import { describe, expect, it } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { drawnText, useCharts } from "../../test/charts";
import { ArrTrajectoryChart } from "./arr-trajectory-chart";
import type { PlanSimulation } from "./types";

useCharts();

const plan = (values: number[]) => values.map((arr_cents, i) => ({ month: `2026-${11 + i}`, closing_cents: 0, mrr_cents: arr_cents / 12, arr_cents }));
const simulation = {
  scenario: "upside",
  months: plan([6_000_000, 9_000_000]),
  others: { base: plan([5_500_000, 7_000_000]), downside: plan([5_000_000, 4_000_000]) },
  answers: {},
} as unknown as PlanSimulation;
const props = {
  actualArr: [{ month: "2026-09", arr_cents: 4_000_000 }, { month: "2026-10", arr_cents: 5_000_000 }],
  simulation,
  milestones: [{ month: "2026-11", arr_cents: 6_200_000 }],
};

describe("ArrTrajectoryChart", () => {
  it("escribe hoy, los hitos y a dónde llega cada escenario", async () => {
    const { container } = render(<ArrTrajectoryChart {...props} />);
    const texts = (await drawnText(container)).map((t) => t.replace(/\u00a0/g, " "));
    expect(texts).toEqual(expect.arrayContaining(["Hoy", "Hito 62 mil €", "Cielo 90 mil €", "Tierra 70 mil €", "Infierno 40 mil €"]));
  });
  it("en el mes de un hito, el globo lo dice", async () => {
    const { container } = render(<ArrTrajectoryChart {...props} />);
    await drawnText(container);
    for (let i = 0; i < 3; i++) fireEvent.keyDown(screen.getByRole("img"), { key: "ArrowRight" });
    await waitFor(() => expect(container.textContent?.replace(/\u00a0/g, " ")).toContain("Hito del plan (Cielo): 62.000 €"));
  });
});
