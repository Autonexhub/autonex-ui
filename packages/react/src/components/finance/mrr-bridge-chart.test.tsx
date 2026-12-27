import { describe, expect, it } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { drawnText, useCharts } from "../../test/charts";
import { MrrBridgeChart } from "./mrr-bridge-chart";

useCharts();

const row = { month: "2026-10", start_cents: 2_570_000, new_cents: 210_000, expansion_cents: 0, contraction_cents: -75_000, churn_cents: 0, timing_cents: -5_000, net_cents: 130_000 };

describe("MrrBridgeChart", () => {
  it("escribe cada paso con su signo, del MRR inicial al final", async () => {
    const { container } = render(<MrrBridgeChart row={row} />);
    const texts = (await drawnText(container)).map((t) => t.replace(/\u00a0/g, " "));
    expect(texts).toEqual(expect.arrayContaining(["MRR inicial", "25.700 €", "Nuevo", "+2.100 €", "Contracción", "−750 €", "Sin facturar / atrasadas", "−50 €", "MRR final", "27.000 €"]));
    expect(screen.getByRole("img", { name: /Puente del MRR de Octubre/ })).toBeTruthy();
  });
  it("explica lo que no es alta ni baja", async () => {
    const { container } = render(<MrrBridgeChart row={row} />);
    await drawnText(container);
    for (let i = 0; i < 4; i++) fireEvent.keyDown(screen.getByRole("img"), { key: "ArrowDown" });
    await waitFor(() => expect(container.textContent).toContain("No son altas ni bajas."));
  });
});
