const tone = (color: string, percent: number) => `color-mix(in oklab, ${color} ${percent}%, var(--card))`;

/** Lo que entra y lo que sale, siempre del mismo color. Verde y rojo no: son para lo que va bien o mal. */
export const FINANCE_COLORS = {
  in: "var(--chart-2)",
  in2: tone("var(--chart-2)", 62),
  in3: tone("var(--chart-2)", 40),
  out: "var(--chart-1)",
  out2: tone("var(--chart-1)", 62),
  out3: tone("var(--chart-1)", 40),
  /** Un saldo o un resultado. */
  net: "var(--foreground)",
  /** Lo que no es ni una cosa ni la otra. */
  plan: "var(--muted-foreground)",
} as const;

/** Los escenarios del plan: Cielo, Tierra e Infierno. */
export const SCENARIO_COLORS = {
  upside: "var(--chart-2)",
  base: "var(--chart-5)",
  downside: "var(--chart-1)",
} as const;
