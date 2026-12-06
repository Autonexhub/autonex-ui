import { describe, expect, it } from "vitest";
import { bridgeSteps } from "./chart-data";
import type { MrrMovementMonth } from "./types";

const row: MrrMovementMonth = {
  month: "2026-11",
  start_cents: 100000,
  new_cents: 20000,
  expansion_cents: 0,
  contraction_cents: 0,
  churn_cents: -10000,
  timing_cents: 5000,
  net_cents: 10000,
};

describe("bridgeSteps · En pausa", () => {
  it("sin paused_cents, igual que antes", () => {
    expect(bridgeSteps(row).map((s) => [s.key, s.cents])).toEqual([
      ["start", 100000], ["new", 20000], ["churn", -10000], ["timing", 5000], ["end", 115000],
    ]);
    expect(bridgeSteps({ ...row, paused_cents: 0 }).map((s) => s.key)).not.toContain("paused");
  });

  it("con paused_cents: «En pausa» antes de timing, con su signo y sumado al MRR final", () => {
    const steps = bridgeSteps({ ...row, paused_cents: -8000 });
    expect(steps.map((s) => [s.key, s.label, s.cents])).toEqual([
      ["start", "MRR inicial", 100000],
      ["new", "Nuevo", 20000],
      ["churn", "Churn", -10000],
      ["paused", "En pausa", -8000],
      ["timing", "Sin facturar / atrasadas", 5000],
      ["end", "MRR final", 107000],
    ]);
    const paused = steps.find((s) => s.key === "paused")!;
    expect(paused).toMatchObject({ kind: "down", base: 102000, value: 8000 });
    // Reanudar una pausa suma.
    expect(bridgeSteps({ ...row, paused_cents: 3000 }).find((s) => s.key === "paused")).toMatchObject({ kind: "up", cents: 3000 });
  });
});

describe("MrrBridgeChartLabels · compatibilidad", () => {
  it("los `steps` de 11.2 (sin `paused`) siguen siendo válidos", async () => {
    const { MrrBridgeChart } = await import("./mrr-bridge-chart");
    const labels: NonNullable<Parameters<typeof MrrBridgeChart>[0]["labels"]> = {
      steps: { start: "a", end: "b", timing: "c", new: "d", expansion: "e", reactivation: "f", contraction: "g", churn: "h" },
    };
    expect(labels.steps?.paused).toBeUndefined();
  });
});
