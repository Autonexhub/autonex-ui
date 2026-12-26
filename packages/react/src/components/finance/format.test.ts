import { describe, expect, it } from "vitest";
import { formatAccounting, formatCentsCompact, formatCentsRound, formatCentsSigned, formatMonthAxis, formatSignedPlain, milestoneLabel } from "./format";

const plain = (s: string) => s.replace(/[\u00a0\u202f]/g, " ");

describe("cifras de Finanzas", () => {
  it("importes sin céntimos, con signo y en miles", () => {
    expect(plain(formatCentsRound(123400))).toBe("1.234 €");
    expect(plain(formatCentsRound(-123400))).toBe("−1.234 €");
    expect(plain(formatCentsSigned(210000))).toBe("+2.100 €");
    expect(plain(formatCentsSigned(-319400))).toBe("−3.194 €");
    expect(plain(formatCentsSigned(20))).toBe("0 €");
    expect(plain(formatCentsCompact(35000000))).toBe("350 mil €");
    expect(plain(formatCentsCompact(1254000))).toBe("12,5 mil €");
    // Según la versión de Intl, con espacio o sin él.
    expect(plain(formatCentsCompact(100000000))).toMatch(/^1 M ?€$/);
  });

  it("en las tablas, sin el símbolo: los negativos entre paréntesis o con su signo", () => {
    expect([formatAccounting(123456), formatAccounting(-123456), formatAccounting(20), formatAccounting(null)]).toEqual(["1.235", "(1.235)", "–", ""]);
    expect([formatSignedPlain(123456), formatSignedPlain(-123456), formatSignedPlain(0)]).toEqual(["+1.235", "−1.235", "0"]);
  });

  it("meses y hitos en palabras", () => {
    expect(formatMonthAxis("2027-03")).toBe("mar 27");
    expect(plain(milestoneLabel({ month: "2026-12", arr_cents: 35000000 }))).toBe("350 mil € en dic 26");
  });
});
