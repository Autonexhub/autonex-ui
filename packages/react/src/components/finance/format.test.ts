import { describe, expect, it } from "vitest";
import { formatAccounting, formatCentsCompact, formatCentsRound, formatCentsSigned, formatMonthAxis, formatSignedPlain, milestoneLabel } from "./format";

const plain = (s: string) => s.replace(/[\u00a0\u202f]/g, " ");

describe("cifras de Finanzas", () => {
  it("importes sin céntimos, con signo y en miles", () => {
    expect(plain(formatCentsRound(412400))).toBe("4.124 €");
    expect(plain(formatCentsRound(-412400))).toBe("−4.124 €");
    expect(plain(formatCentsSigned(130600))).toBe("+1.306 €");
    expect(plain(formatCentsSigned(-225700))).toBe("−2.257 €");
    expect(plain(formatCentsSigned(20))).toBe("0 €");
    expect(plain(formatCentsCompact(16600000))).toBe("166 mil €");
    expect(plain(formatCentsCompact(4948800))).toBe("49,5 mil €");
    // Según la versión de Intl, con espacio o sin él.
    expect(plain(formatCentsCompact(100000000))).toMatch(/^1 M ?€$/);
  });

  it("en las tablas, sin el símbolo: los negativos entre paréntesis o con su signo", () => {
    expect([formatAccounting(123456), formatAccounting(-123456), formatAccounting(20), formatAccounting(null)]).toEqual(["1.235", "(1.235)", "–", ""]);
    expect([formatSignedPlain(123456), formatSignedPlain(-123456), formatSignedPlain(0)]).toEqual(["+1.235", "−1.235", "0"]);
  });

  it("meses y hitos en palabras", () => {
    expect(formatMonthAxis("2027-03")).toBe("mar 27");
    expect(plain(milestoneLabel({ month: "2027-03", arr_cents: 16600000 }))).toBe("166 mil € en mar 27");
  });
});
