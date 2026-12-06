import { describe, expect, it } from "vitest";
import { nextSort, sortRows } from "./sort-rows";

type R = { name: string | null; n?: number | null };
const names = (rows: R[]) => rows.map((r) => r.name);

describe("sortRows", () => {
  const rows: R[] = [{ name: "Zamora" }, { name: null }, { name: "Ávila" }, { name: "avila" }];
  const g = { name: (r: R) => r.name };

  it("textos en español sin tildes ni mayúsculas; vacíos al final en los dos sentidos; estable", () => {
    expect(names(sortRows(rows, { key: "name", dir: "asc" }, g))).toEqual(["Ávila", "avila", "Zamora", null]);
    expect(names(sortRows(rows, { key: "name", dir: "desc" }, g))).toEqual(["Zamora", "Ávila", "avila", null]);
  });

  it("números como números; undefined y NaN al final", () => {
    const nums: R[] = [{ name: "a", n: 10 }, { name: "b", n: 2 }, { name: "c", n: NaN }, { name: "d" }, { name: "e", n: -5 }];
    const get = { n: (r: R) => r.n };
    expect(names(sortRows(nums, { key: "n", dir: "asc" }, get))).toEqual(["e", "b", "a", "c", "d"]);
    expect(names(sortRows(nums, { key: "n", dir: "desc" }, get))).toEqual(["a", "b", "e", "c", "d"]);
  });

  it("números dentro del texto en orden natural", () => {
    const docs: R[] = [{ name: "F-10" }, { name: "F-2" }];
    expect(names(sortRows(docs, { key: "name", dir: "asc" }, g))).toEqual(["F-2", "F-10"]);
  });

  it("sin orden o sin getter devuelve la misma lista sin mutarla", () => {
    expect(sortRows(rows, null, g)).toBe(rows);
    expect(sortRows(rows, { key: "x", dir: "asc" }, g)).toBe(rows);
    const copy = [...rows];
    sortRows(rows, { key: "name", dir: "asc" }, g);
    expect(rows).toEqual(copy);
  });
});

describe("nextSort", () => {
  it("asc → desc → sin orden; otra columna empieza en asc", () => {
    expect(nextSort(null, "a")).toEqual({ key: "a", dir: "asc" });
    expect(nextSort({ key: "a", dir: "asc" }, "a")).toEqual({ key: "a", dir: "desc" });
    expect(nextSort({ key: "a", dir: "desc" }, "a")).toBeNull();
    expect(nextSort({ key: "a", dir: "desc" }, "b")).toEqual({ key: "b", dir: "asc" });
  });
});
